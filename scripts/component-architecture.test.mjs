import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';
import * as css from 'css-tree';

const root = new URL('../', import.meta.url);
const path = relative => new URL(relative, root).pathname;
const inventory = JSON.parse(readFileSync(path('docs/architecture/component-migration.json'), 'utf8'));

test('every public component maps to an implemented primitive and removed APIs stay absent', () => {
  const config = ts.readConfigFile(path('packages/daisu-ui/tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, path('packages/daisu-ui'));
  const program = ts.createProgram(parsed.fileNames, { ...parsed.options, noEmit: true });
  const checker = program.getTypeChecker();
  const names = entry => new Set(checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(path(`packages/daisu-ui/src/${entry}.ts`)))).map(symbol => symbol.name));
  const themed = names('index'), primitives = names('primitives');
  for (const item of inventory.components) {
    if (item.status === 'removed') { assert(!themed.has(item.name), item.name); continue; }
    assert.equal(item.status, 'implemented', item.name);
    assert(themed.has(item.name), `missing themed component ${item.name}`);
    assert(primitives.has(item.primitive), `missing primitive for ${item.name}: ${item.primitive}`);
  }
});

test('the built primitives graph has no default stylesheet dependency', () => {
  const seen = new Set();
  function visit(file) {
    if (seen.has(file)) return;
    seen.add(file);
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
    for (const statement of source.statements) {
      if (!(ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) || !statement.moduleSpecifier || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const target = statement.moduleSpecifier.text;
      assert(!target.endsWith('.css'), `${file} imports ${target}`);
      if (target.startsWith('.')) visit(resolve(dirname(file), target));
    }
  }
  visit(path('packages/daisu-ui/dist/primitives.js'));
  assert(seen.size > 80, 'all primitive dependencies must be inspected');
});

test('generic state classes never impose global component layout', () => {
  const states = new Set(['.ui-active', '.ui-disabled', '.ui-loading', '.ui-checked', '.ui-open', '.ui-leaving', '.ui-invalid', '.ui-readonly']);
  for (const name of readdirSync(path('packages/daisu-ui/src')).filter(name => name.endsWith('.css'))) {
    css.walk(css.parse(readFileSync(path(`packages/daisu-ui/src/${name}`), 'utf8')), { visit: 'Rule', enter(node) {
      const selectors = css.generate(node.prelude).split(',');
      for (const selector of selectors) assert(!states.has(selector.trim()), `${name} styles state ${selector} globally`);
    } });
  }
});
