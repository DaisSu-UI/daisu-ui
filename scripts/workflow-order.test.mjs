import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const name of ['ci.yml', 'release.yml', 'documentation.yml']) {
  test(`${name}: consumer documentation examples require built package declarations`, () => {
    const workflow = readFileSync(new URL(`../.github/workflows/${name}`, import.meta.url), 'utf8');
    const commands = [...workflow.matchAll(/^\s+run:\s*(.+)$/gm)].map(match => match[1].trim());
    const install = commands.findIndex(command => command.startsWith('npm ci '));
    const build = commands.indexOf('npm run ui:build');
    const check = commands.indexOf('node apps/docs/generate.mjs --check');
    assert(install >= 0 && install < build && build < check,
      'A clean Runner must install dependencies and build @daisu-ui/ui before checking examples through its public exports.');
  });
}
