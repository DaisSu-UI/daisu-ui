import test from 'node:test';
import assert from 'node:assert/strict';
import { componentSourcePath } from './source-path.mjs';

test('local component declarations keep repository-relative links', () => {
  assert.equal(componentSourcePath('/project/ui/packages/daisu-ui/src/Button.tsx', '/project/ui'), 'packages/daisu-ui/src/Button.tsx');
});
test('a release checkout sharing dependencies cannot truncate Motion source links', () => {
  assert.equal(componentSourcePath('/project/ui/node_modules/@lynx-js/motion/dist/index.d.ts', '/project/ui/artifacts/release/ui'), 'node_modules/@lynx-js/motion/dist/index.d.ts');
  assert.equal(componentSourcePath('/store/.pnpm/motion/node_modules/@lynx-js/motion/dist/index.d.ts', '/project/ui'), 'node_modules/@lynx-js/motion/dist/index.d.ts');
});
test('Windows paths normalize and unrelated external declarations fail explicitly', () => {
  assert.equal(componentSourcePath('C:\\project\\ui\\packages\\daisu-ui\\src\\Button.tsx', 'C:\\project\\ui'), 'packages/daisu-ui/src/Button.tsx');
  assert.throws(() => componentSourcePath('/unrelated/index.d.ts', '/project/ui'), /outside the repository/);
});
