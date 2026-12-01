#!/usr/bin/env node
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { resolve, join } from "node:path";
import { parseArgs, promisify } from "node:util";

const { values } = parseArgs({
  options: {
    client: { type: "string" },
    "agent-script": { type: "string" },
    "segment-seconds": { type: "string", default: "30" },
    segments: { type: "string", default: "0" },
    output: { type: "string" },
    bundle: { type: "string" },
    "js-profile-type": { type: "string" },
    "js-profile-interval": { type: "string" },
    reconnect: { type: "boolean", default: false },
    help: { type: "boolean" },
  },
});
if (values.help) {
  console.log(
    "node scripts/lynx-trace-watch.mjs [--client ID] [--agent-script /path/to/agent-lynx/dist/index.mjs] [--segment-seconds 30] [--segments 0] [--bundle apps/demo/dist/app.lynx.bundle] [--output artifacts/trace-watch/RUN] [--js-profile-type quickjs|v8 --js-profile-interval 100] [--reconnect]\n0 segments records until Ctrl+C. JS sampling and reconnect are off by default. Reconnect only recovers this runner's acknowledged recording after an explicit device transport disconnect. Each segment is stopped, downloaded and parsed; gaps are reported. Does not install tools, change sandbox settings or claim performance passed.",
  );
  process.exit(0);
}
const seconds = Number(values["segment-seconds"]),
  limit = Number(values.segments);
if (
  !Number.isFinite(seconds) ||
  seconds < 0.1 ||
  seconds > 300 ||
  !Number.isSafeInteger(limit) ||
  limit < 0
)
  throw new Error(
    "segment-seconds must be 0.1..300; segments must be a nonnegative integer.",
  );
const profileType = values["js-profile-type"];
const profileInterval = Number(values["js-profile-interval"] ?? "100");
if (profileType !== undefined && !["quickjs", "v8"].includes(profileType))
  throw new Error("js-profile-type must be quickjs or v8.");
if (values["js-profile-interval"] !== undefined && profileType === undefined)
  throw new Error("js-profile-interval requires js-profile-type.");
if (!Number.isSafeInteger(profileInterval) || profileInterval <= 0)
  throw new Error("js-profile-interval must be a positive safe integer.");
const directory = resolve(
  values.output ??
    `artifacts/trace-watch/${new Date().toISOString().replace(/[:.]/g, "-")}`,
);
await mkdir(directory, { recursive: true });
const manifestPath = join(directory, "manifest.json");
try {
  await readFile(manifestPath);
  throw new Error(
    "Output already contains a recording; choose a new output directory.",
  );
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const execute = promisify(execFile);
const command = values["agent-script"] ? process.execPath : "agent-lynx";
const prefix = values["agent-script"] ? [resolve(values["agent-script"])] : [];
const run = async (args, name, options = {}) => {
  let result;
  try {
    result = await execute(command, [...prefix, ...args], {
      timeout: 90000,
      maxBuffer: 32 * 1024 * 1024,
      ...options,
    });
  } catch (error) {
    const diagnostic = String(error.stderr || error.message);
    await writeFile(join(directory, `${name}.error.txt`), diagnostic);
    const failure = new Error(`${name}: ${diagnostic.slice(0, 2000)}`);
    const guarded =
      /CODEX_SANDBOX_NETWORK_DISABLED|Network access is disabled/i.test(
        diagnostic,
      );
    failure.guarded = guarded;
    failure.transportDisconnected =
      !guarded &&
      /device ['"][^'"]+['"] (?:not found|offline)|\bdevice offline\b|no devices\/emulators found|\bdevice disconnected\b/i.test(
        diagnostic,
      );
    failure.noClients =
      !guarded && /No Lynx DevTool clients were found/i.test(diagnostic);
    failure.traceNotStarted =
      !guarded && /Tracing is not started/i.test(diagnostic);
    throw failure;
  }
  await writeFile(join(directory, `${name}.json`), result.stdout);
  if (result.stderr)
    await writeFile(join(directory, `${name}.stderr.txt`), result.stderr);
  return JSON.parse(result.stdout);
};
const manifest = {
  startedAt: new Date().toISOString(),
  status: "connecting",
  mode: "segmented-continuous",
  client: null,
  bundle: null,
  jsProfile: profileType
    ? { enabled: true, type: profileType, interval: profileInterval }
    : { enabled: false },
  segments: [],
  reconnect: { enabled: values.reconnect, recoveries: [] },
  error: null,
};
const save = async () => {
  await writeFile(
    `${manifestPath}.tmp`,
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  await rename(`${manifestPath}.tmp`, manifestPath);
};
let stopping = false,
  wake,
  active = false,
  client,
  segment,
  reconnectProbe;
const stop = () => {
  stopping = true;
  wake?.();
  reconnectProbe?.abort();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
const collectTrace = async (record, ended, name) => {
  record.dataLossOccurred = ended.dataLossOccurred ?? null;
  const path = join(directory, `${name}.pftrace`);
  await run(
    [
      "trace",
      "read-data",
      "--client",
      client,
      "--stream",
      String(ended.stream),
      "--output",
      path,
    ],
    `${name}-download`,
  );
  const bytes = await readFile(path);
  if (!bytes.length) throw new Error("Downloaded trace is empty.");
  record.file = path;
  record.bytes = bytes.length;
  record.sha256 = createHash("sha256").update(bytes).digest("hex");
  const summary = await run(
    ["trace", "event-summary", path, "--json"],
    `${name}-events`,
  );
  record.totalEvents = summary.totalEvents;
  record.parseSucceeded = summary.parseSucceeded === true;
  record.hasLynxEvents = (summary.events ?? []).some(
    (event) =>
      /lynx|lepus|diffVdom|layout|loadBundle|loadTemplate|UIOperation|Painting/i.test(
        event.name,
      ) && event.count > 0,
  );
  record.valid =
    summary.success === true &&
    record.parseSucceeded &&
    summary.totalEvents > 0 &&
    record.hasLynxEvents &&
    ended.dataLossOccurred === false;
  record.savedAt = new Date().toISOString();
  if (!record.valid)
    throw new Error(
      "Trace validation failed: inspect parser, event names and data loss evidence.",
    );
};
const finishSegment = async () => {
  const name = String(segment.index).padStart(4, "0");
  const ended = await run(["trace", "end", "--client", client], `${name}-end`);
  active = false;
  if (!ended.success || ended.stream === undefined)
    throw new Error("Trace end returned no stream.");
  segment.recordingEndedAt = new Date().toISOString();
  await collectTrace(segment, ended, name);
  await save();
  console.log(JSON.stringify({ type: "segment", ...segment }));
};
const pause = (milliseconds) =>
  new Promise((resolveWait) => {
    const timer = setTimeout(() => {
      wake = undefined;
      resolveWait();
    }, milliseconds);
    wake = () => {
      clearTimeout(timer);
      wake = undefined;
      resolveWait();
    };
    if (stopping) wake();
  });
const recoverDisconnectedTrace = async (error) => {
  segment.error = error.message;
  segment.failedAt = new Date().toISOString();
  const recovery = {
    index: manifest.reconnect.recoveries.length + 1,
    segmentIndex: segment.index,
    client,
    status: "waiting-for-same-client",
    valid: false,
    recordingStartedAt: segment.recordingStartedAt,
    disconnectedAt: segment.failedAt,
    attempts: 0,
  };
  manifest.reconnect.recoveries.push(recovery);
  manifest.status = "reconnecting";
  await save();
  console.log(
    JSON.stringify({
      type: "reconnecting",
      client,
      directory,
      segmentIndex: segment.index,
    }),
  );
  while (!stopping) {
    const name = `recovery-${String(recovery.index).padStart(4, "0")}-${++recovery.attempts}`;
    reconnectProbe = new AbortController();
    let sameClient = false;
    try {
      const clients = await run(["list-clients"], `${name}-clients`, {
        timeout: 5000,
        signal: reconnectProbe.signal,
      });
      if (!Array.isArray(clients))
        throw new Error("Client discovery returned malformed data.");
      sameClient = clients.some((item) => String(item.id) === client);
    } catch (failure) {
      if (stopping) break;
      if (!failure.transportDisconnected && !failure.noClients) throw failure;
      recovery.lastTransportError = failure.message;
    } finally {
      reconnectProbe = undefined;
    }
    if (!sameClient) {
      await save();
      await pause(1000);
      continue;
    }
    recovery.reconnectedAt = new Date().toISOString();
    recovery.transportGapMs =
      Date.parse(recovery.reconnectedAt) - Date.parse(recovery.disconnectedAt);
    let ended;
    try {
      ended = await run(["trace", "end", "--client", client], `${name}-end`);
    } catch (failure) {
      if (failure.traceNotStarted) {
        active = false;
        recovery.status = "already-ended";
        recovery.dataNotRecovered = true;
        recovery.error = failure.message;
        recovery.completedAt = new Date().toISOString();
        break;
      }
      if (!failure.transportDisconnected) throw failure;
      recovery.lastTransportError = failure.message;
      await save();
      await pause(1000);
      continue;
    }
    if (!ended.success || ended.stream === undefined)
      throw new Error("Recovery trace end returned no stream.");
    active = false;
    recovery.recordingEndedAt = new Date().toISOString();
    // Retain the failed original segment. Recovered bytes use a distinct filename.
    await collectTrace(
      recovery,
      ended,
      `recovery-${String(recovery.index).padStart(4, "0")}`,
    );
    segment.recordingEndedAt = recovery.recordingEndedAt;
    recovery.status = "recovered";
    recovery.completedAt = new Date().toISOString();
    break;
  }
  if (active) {
    // Ctrl+C during an unavailable transport must not wait forever or claim a flush.
    recovery.status = "interrupted";
    manifest.pendingRecovery = {
      client,
      segmentIndex: segment.index,
      reason:
        "Stopped while the device transport was unavailable; native trace may still be active.",
    };
    active = false;
  }
  manifest.status = stopping ? "stopped" : "recording";
  await save();
  console.log(JSON.stringify({ type: "recovery", ...recovery }));
};
try {
  if (values.bundle) {
    const path = resolve(values.bundle),
      bytes = await readFile(path);
    manifest.bundle = {
      path,
      bytes: bytes.length,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    };
  }
  await save();
  const clients = await run(["list-clients"], "clients");
  if (!Array.isArray(clients) || !clients.length)
    throw new Error(
      "No DevTool client found. Open a tracing-capable host with DevTool enabled.",
    );
  const chosen = values.client
    ? clients.find((item) => String(item.id) === values.client)
    : clients.length === 1
      ? clients[0]
      : null;
  if (!chosen)
    throw new Error(
      "Select a discovered client with --client ID; multiple clients are not selected automatically.",
    );
  client = String(chosen.id);
  manifest.client = chosen;
  await run(["list-sessions", "--client", client], "initial-sessions");
  manifest.status = "recording";
  await save();
  while (!stopping && (!limit || manifest.segments.length < limit)) {
    segment = { index: manifest.segments.length + 1, valid: false };
    const started = await run(
      [
        "trace",
        "start",
        "--client",
        client,
        "--no-force-gc",
        ...(profileType
          ? [
              "--js-profile-type",
              profileType,
              "--js-profile-interval",
              String(profileInterval),
            ]
          : []),
      ],
      `${String(segment.index).padStart(4, "0")}-start`,
    );
    if (started.restartRequired)
      throw new Error(
        "Host restart required to enable tracing. Restart only the target host, rediscover its client, then rerun.",
      );
    if (started.success !== true)
      throw new Error(
        "Trace start was not acknowledged. Verify Android local_test / iOS Profile support.",
      );
    active = true;
    segment.recordingStartedAt = new Date().toISOString();
    const previous = manifest.segments.at(-1);
    segment.gapSincePreviousMs = previous
      ? previous.recordingEndedAt
        ? Date.parse(segment.recordingStartedAt) -
          Date.parse(previous.recordingEndedAt)
        : null
      : null;
    if (previous && !previous.recordingEndedAt)
      segment.gapReason =
        "Previous recording ended while disconnected; its end time is unknown.";
    manifest.segments.push(segment);
    await save();
    console.log(
      JSON.stringify({
        type: "recording",
        index: segment.index,
        client,
        directory,
      }),
    );
    await pause(seconds * 1000);
    try {
      await finishSegment();
    } catch (error) {
      if (values.reconnect) {
        segment.error ??= error.message;
        segment.failedAt ??= new Date().toISOString();
      }
      if (
        !values.reconnect ||
        !active ||
        !error.transportDisconnected ||
        stopping
      )
        throw error;
      await recoverDisconnectedTrace(error);
    }
  }
  manifest.status = "stopped";
} catch (error) {
  manifest.status = "failed";
  manifest.error = String(error.message ?? error);
  if (values.reconnect && error.guarded && active) {
    segment.error ??= manifest.error;
  }
  const recovery = manifest.reconnect.recoveries.at(-1);
  if (recovery?.status === "waiting-for-same-client") {
    recovery.status = "failed";
    recovery.error = manifest.error;
  }
  console.error(manifest.error);
  process.exitCode = 1;
} finally {
  if (active && segment?.error) {
    manifest.pendingRecovery = {
      client,
      segmentIndex: segment.index,
      reason:
        "Recovery stopped before the acknowledged native trace could be safely ended.",
    };
    active = false;
  } else if (active) {
    try {
      await finishSegment();
    } catch (error) {
      manifest.cleanupError = String(error.message ?? error);
      manifest.status = "failed";
      process.exitCode = 1;
    }
  }
  manifest.endedAt = new Date().toISOString();
  await save();
  process.off("SIGINT", stop);
  process.off("SIGTERM", stop);
}
