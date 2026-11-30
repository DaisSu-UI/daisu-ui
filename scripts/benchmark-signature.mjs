import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { signatureSvg, signatureSvgRange } from '../packages/daisu-ui/dist/signatureModel.js';

const results = [];
for (const count of [1000, 5000, 20000]) {
  const stroke = { color: '#000', points: Array.from({ length: count }, (_, index) => ({ x: index % 300, y: index * 7 % 150, width: 3, time: index })) };
  const start = Math.max(0, count - 256);
  signatureSvgRange(stroke, start, count, 300, 150);
  const before = performance.now();
  const incremental = signatureSvgRange(stroke, start, count, 300, 150);
  const serializeMs = performance.now() - before;
  const incrementalBytes = Buffer.byteLength(incremental);
  assert(incrementalBytes < 65536, 'one incremental SVG update must stay under 64 KiB for the reference stroke');
  results.push({ points: count, fullSvgBytes: Buffer.byteLength(signatureSvg([stroke], 300, 150)), incrementalBytes, incrementalSerializeMs: Number(serializeMs.toFixed(3)) });
}
const report = { scope: 'Node serialization only; excludes React/native rendering and device frame times', node: process.version, results };
await mkdir(new URL('../artifacts/', import.meta.url), { recursive: true });
await writeFile(new URL('../artifacts/signature-benchmark.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
