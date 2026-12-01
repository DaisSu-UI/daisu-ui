import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, writeFile, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const runner = new URL("./lynx-trace-watch.mjs", import.meta.url);
const agentSource = `
import {writeFile,readFile} from 'node:fs/promises';
const a=process.argv.slice(2), mode=process.env.DAISU_TRACE_TEST_MODE;
const stateFile=new URL('./state.json',import.meta.url);
let state={commands:[],endCalls:0,probes:0};try{state=JSON.parse(await readFile(stateFile,'utf8'));}catch{}
const save=()=>writeFile(stateFile,JSON.stringify(state));
const fail=message=>{console.error(message);process.exit(1);};
state.commands.push(a);await save();
if(a[0]==='list-clients') {
 if(mode?.startsWith('reconnect')&&state.dropped){
  if(mode==='reconnect-guard')fail('[CODEX_SANDBOX_NETWORK_DISABLED] Network access is disabled');
  if(mode==='reconnect-wait')await new Promise(resolve=>setTimeout(resolve,30000));
  state.probes++;await save();
  if(state.probes===1)console.log(JSON.stringify([{id:'unrelated-client'}]));
  else console.log(JSON.stringify([{id:'test-client'}]));
 }else console.log(JSON.stringify([{id:'test-client',info:{App:'fixture',sdkVersion:'4.0'}}]));
}
else if(a[0]==='list-sessions') console.log(JSON.stringify([{session_id:1,type:'lynx',url:'test.bundle'}]));
else if(a[1]==='start') {
 if(mode==='already-started')fail('CDP request error: Tracing already started');
 console.log(JSON.stringify(mode==='restart'?{restartRequired:true}:{success:true,args:a}));
}
else if(a[1]==='end') {
 state.endCalls++;await save();
 if(mode==='guard')fail("[CODEX_SANDBOX_NETWORK_DISABLED] device 'test-device' not found");
 if(mode?.startsWith('reconnect')&&state.endCalls===1){state.dropped=true;await save();fail("device 'test-device' not found");}
 if(mode==='reconnect-ended'&&state.endCalls===2)fail('Tracing is not started');
 console.log(JSON.stringify({success:true,stream:'42',dataLossOccurred:mode==='loss'||(mode==='reconnect-loss'&&state.endCalls===2)}));
}
else if(a[1]==='read-data'){
 const output=a[a.indexOf('--output')+1];
 if(mode==='download-disconnect')fail("device 'test-device' not found");
 await writeFile(output,output.includes('recovery-')?'recovered-fixture':'trace-fixture');console.log(JSON.stringify({success:true}));
}
else if(a[1]==='event-summary') console.log(JSON.stringify({success:true,parseSucceeded:!(mode==='reconnect-parse'&&a[2].includes('recovery-')),totalEvents:mode==='empty'?0:3,events:mode==='empty'?[]:[{name:'Lynx::Layout',count:3}]}));
else process.exit(2);
`;

async function record(t, mode, interrupt = false, extra = []) {
  const directory = await mkdtemp(join(tmpdir(), "daisu-trace-watch-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const agent = join(directory, "agent.mjs"),
    output = join(directory, "recording");
  await writeFile(agent, agentSource);
  const child = spawn(
    process.execPath,
    [
      runner.pathname,
      "--agent-script",
      agent,
      "--output",
      output,
      "--segment-seconds",
      interrupt === true ? "30" : "0.1",
      "--segments",
      "2",
      ...extra,
    ],
    { env: { ...process.env, DAISU_TRACE_TEST_MODE: mode } },
  );
  let stdout = "",
    stderr = "",
    interrupted = false;
  child.stdout.on("data", (data) => {
    stdout += data;
    const marker = typeof interrupt === "string" ? interrupt : "recording";
    if (interrupt && !interrupted && stdout.includes(`"type":"${marker}"`)) {
      interrupted = true;
      if (marker === "reconnecting")
        setTimeout(() => child.kill("SIGINT"), 150);
      else child.kill("SIGINT");
    }
  });
  child.stderr.on("data", (data) => {
    stderr += data;
  });
  const code = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error("Fixture recorder did not stop within 10 seconds"));
    }, 10000);
    child.on("error", reject);
    child.on("exit", (code) => {
      clearTimeout(timeout);
      resolve(code);
    });
  });
  return {
    code,
    stdout,
    stderr,
    output,
    manifest: JSON.parse(await readFile(join(output, "manifest.json"), "utf8")),
    state: JSON.parse(await readFile(join(directory, "state.json"), "utf8")),
  };
}

test("watcher rotates traces with parser evidence, hashes and explicit recording gaps", async (t) => {
  const result = await record(t, "valid");
  assert.equal(result.code, 0);
  assert.equal(result.manifest.status, "stopped");
  assert.equal(result.manifest.client.id, "test-client");
  assert.deepEqual(result.manifest.jsProfile, { enabled: false });
  assert.equal(
    (await readFile(join(result.output, "0001-start.json"), "utf8")).includes(
      "js-profile-type",
    ),
    false,
  );
  assert.equal(result.manifest.segments.length, 2);
  for (const segment of result.manifest.segments) {
    assert.equal(segment.valid, true);
    assert.equal(segment.bytes, 13);
    assert.match(segment.sha256, /^[a-f0-9]{64}$/);
  }
  assert.equal(result.manifest.segments[0].gapSincePreviousMs, null);
  assert.ok(result.manifest.segments[1].gapSincePreviousMs >= 0);
});
test("optional JS sampling reaches every segment and its configuration is recorded", async (t) => {
  const result = await record(t, "valid", false, [
    "--js-profile-type",
    "quickjs",
    "--js-profile-interval",
    "1000",
  ]);
  assert.equal(result.code, 0);
  assert.deepEqual(result.manifest.jsProfile, {
    enabled: true,
    type: "quickjs",
    interval: 1000,
  });
  for (const segment of result.manifest.segments) {
    const started = JSON.parse(
      await readFile(
        join(
          result.output,
          `${String(segment.index).padStart(4, "0")}-start.json`,
        ),
        "utf8",
      ),
    );
    assert.ok(started.args.includes("--js-profile-type"));
    assert.equal(
      started.args[started.args.indexOf("--js-profile-type") + 1],
      "quickjs",
    );
    assert.equal(
      started.args[started.args.indexOf("--js-profile-interval") + 1],
      "1000",
    );
  }
});
test("invalid sampling options fail before connecting or creating recording files", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "daisu-trace-invalid-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const args of [
    ["--js-profile-type", "other"],
    ["--js-profile-type", "quickjs", "--js-profile-interval", "0"],
    ["--js-profile-interval", "100"],
  ]) {
    const child = spawn(
      process.execPath,
      [runner.pathname, "--output", join(directory, "recording"), ...args],
      { stdio: "ignore" },
    );
    const code = await new Promise((resolve, reject) => {
      child.on("error", reject);
      child.on("exit", resolve);
    });
    assert.notEqual(code, 0);
    assert.deepEqual(await readdir(directory), []);
  }
});
test("Ctrl+C flushes the active segment instead of abandoning the native stream", async (t) => {
  const result = await record(t, "valid", true);
  assert.equal(result.code, 0);
  assert.equal(result.manifest.segments.length, 1);
  assert.equal(result.manifest.segments[0].valid, true);
});
for (const mode of ["empty", "loss"])
  test(`${mode} trace evidence cannot be reported as valid`, async (t) => {
    const result = await record(t, mode);
    assert.equal(result.code, 1);
    assert.equal(result.manifest.status, "failed");
    assert.equal(result.manifest.segments[0].valid, false);
    assert.match(result.manifest.error, /validation failed/);
  });
test("a required host restart stops without claiming a trace was recorded", async (t) => {
  const result = await record(t, "restart");
  assert.equal(result.code, 1);
  assert.equal(result.manifest.segments.length, 0);
  assert.match(result.manifest.error, /restart required/);
  assert.equal(
    (await readdir(result.output)).some((name) => name.endsWith(".pftrace")),
    false,
  );
});

test("opt-in reconnect recovers the acknowledged native buffer separately and resumes only the same client", async (t) => {
  const result = await record(t, "reconnect", false, ["--reconnect"]);
  assert.equal(result.code, 0);
  assert.equal(result.manifest.status, "stopped");
  const [failed, next] = result.manifest.segments,
    [recovery] = result.manifest.reconnect.recoveries;
  assert.equal(failed.valid, false);
  assert.match(failed.error, /device .*not found/);
  assert.equal(failed.file, undefined);
  assert.equal(recovery.status, "recovered");
  assert.equal(recovery.valid, true);
  assert.equal(recovery.dataLossOccurred, false);
  assert.equal(recovery.parseSucceeded, true);
  assert.equal(recovery.bytes, 17);
  assert.match(recovery.sha256, /^[a-f0-9]{64}$/);
  assert.ok(recovery.transportGapMs >= 1000);
  assert.equal(next.valid, true);
  assert.equal(
    next.gapSincePreviousMs,
    Date.parse(next.recordingStartedAt) - Date.parse(recovery.recordingEndedAt),
  );
  const files = await readdir(result.output);
  assert.ok(files.includes("0001-end.error.txt"));
  assert.ok(files.includes("recovery-0001.pftrace"));
  assert.ok(files.includes("0002.pftrace"));
  assert.ok(!files.includes("0001.pftrace"));
  assert.equal(await readFile(recovery.file, "utf8"), "recovered-fixture");
  assert.equal(await readFile(next.file, "utf8"), "trace-fixture");
  for (const command of result.state.commands.filter((args) =>
    ["start", "end", "read-data"].includes(args[1]),
  ))
    assert.equal(command[command.indexOf("--client") + 1], "test-client");
  assert.equal(result.state.probes, 2);
});

test("reconnect records an already ended host buffer and leaves the unknown recording gap explicit", async (t) => {
  const result = await record(t, "reconnect-ended", false, ["--reconnect"]);
  assert.equal(result.code, 0);
  const [first, next] = result.manifest.segments,
    [recovery] = result.manifest.reconnect.recoveries;
  assert.equal(first.valid, false);
  assert.equal(recovery.status, "already-ended");
  assert.equal(recovery.valid, false);
  assert.equal(recovery.dataNotRecovered, true);
  assert.equal(next.valid, true);
  assert.equal(next.gapSincePreviousMs, null);
  assert.match(next.gapReason, /unknown/);
  assert.ok(!(await readdir(result.output)).includes("recovery-0001.pftrace"));
});

for (const mode of ["reconnect-loss", "reconnect-parse"])
  test(`${mode} evidence stops reconnect rather than silently starting a new trace`, async (t) => {
    const result = await record(t, mode, false, ["--reconnect"]);
    assert.equal(result.code, 1);
    assert.equal(result.manifest.status, "failed");
    assert.equal(result.manifest.segments.length, 1);
    assert.equal(result.manifest.segments[0].valid, false);
    assert.equal(result.manifest.reconnect.recoveries[0].valid, false);
    assert.equal(result.manifest.reconnect.recoveries[0].status, "failed");
    assert.match(result.manifest.error, /validation failed/);
    assert.equal(
      result.state.commands.filter((args) => args[1] === "start").length,
      1,
    );
  });

for (const mode of ["guard", "reconnect-guard"])
  test(`${mode} never bypasses or retries the sandbox network guard`, async (t) => {
    const result = await record(t, mode, false, ["--reconnect"]);
    assert.equal(result.code, 1);
    assert.match(result.manifest.error, /CODEX_SANDBOX_NETWORK_DISABLED/);
    assert.equal(result.state.endCalls, 1);
    assert.equal(result.manifest.segments[0].valid, false);
    assert.ok(result.manifest.pendingRecovery);
    assert.equal(
      result.manifest.reconnect.recoveries.length,
      mode === "guard" ? 0 : 1,
    );
  });

test("a transport failure after ending a stream is not retried with a possibly consumed download handle", async (t) => {
  const result = await record(t, "download-disconnect", false, ["--reconnect"]);
  assert.equal(result.code, 1);
  assert.equal(result.manifest.segments[0].valid, false);
  assert.match(result.manifest.segments[0].error, /device .*not found/);
  assert.equal(result.manifest.reconnect.recoveries.length, 0);
  assert.equal(
    result.state.commands.filter((args) => args[1] === "read-data").length,
    1,
  );
});

test("Ctrl+C cancels an unavailable reconnect probe promptly and records the still pending native trace", async (t) => {
  const started = Date.now(),
    result = await record(t, "reconnect-wait", "reconnecting", ["--reconnect"]);
  assert.ok(Date.now() - started < 5000);
  assert.equal(result.code, 0);
  assert.equal(result.manifest.status, "stopped");
  assert.equal(result.manifest.segments[0].valid, false);
  assert.equal(result.manifest.reconnect.recoveries[0].status, "interrupted");
  assert.ok(result.manifest.pendingRecovery);
  assert.equal(result.state.endCalls, 1);
});

test("already started from another or unknown recording remains an error even with reconnect enabled", async (t) => {
  for (const flags of [[], ["--reconnect"]]) {
    const result = await record(t, "already-started", false, flags);
    assert.equal(result.code, 1);
    assert.match(result.manifest.error, /Tracing already started/);
    assert.equal(result.manifest.segments.length, 0);
    assert.equal(result.manifest.reconnect.recoveries.length, 0);
    assert.equal(result.state.endCalls, 0);
  }
});

test("an existing recording directory is never overwritten by a reconnect run", async (t) => {
  const result = await record(t, "valid"),
    path = join(result.output, "manifest.json"),
    before = await readFile(path, "utf8");
  const child = spawn(
    process.execPath,
    [runner.pathname, "--output", result.output, "--reconnect"],
    { stdio: "ignore" },
  );
  const code = await new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("exit", resolve);
  });
  assert.notEqual(code, 0);
  assert.equal(await readFile(path, "utf8"), before);
});
