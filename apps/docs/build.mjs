import { starterArchive } from './starter-archive.mjs';
import { prepareDemoEntryRecovery } from './demo-entry-recovery.mjs';
import { createDocumentationAliases, exportMarkdown } from './public/documentation-links.js';
import { buildSearchIndex, checkDocumentationLinks } from './documentation.mjs';
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import css from 'highlight.js/lib/languages/css';
import xml from 'highlight.js/lib/languages/xml';
import bash from 'highlight.js/lib/languages/bash';
import json from 'highlight.js/lib/languages/json';
import markdownLanguage from 'highlight.js/lib/languages/markdown';
import ts from 'typescript';
import { articlePages, documentationGroups, changelogVersions } from './public/navigation.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const output = resolve(here, 'dist');
for (const [name, language] of Object.entries({ javascript, typescript, css, xml, bash, json, markdown: markdownLanguage })) hljs.registerLanguage(name, language);
hljs.registerAliases(['tsx', 'ts'], { languageName: 'typescript' });
hljs.registerAliases(['jsx', 'js'], { languageName: 'javascript' });
hljs.registerAliases(['html', 'vue'], { languageName: 'xml' });
hljs.registerAliases(['sh', 'shell'], { languageName: 'bash' });
const markdown = new MarkdownIt({
  html: false, linkify: true, typographer: true,
  highlight(code, language) {
    return language && hljs.getLanguage(language) ? hljs.highlight(code, { language, ignoreIllegals: true }).value : '';
  },
});
const source = await readFile(resolve(root, 'apps/demo/src/features/ui-demo/catalog.ts'), 'utf8');
const catalogJS = ts.transpile(source, { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 });
const { componentGroups } = await import(`data:text/javascript;base64,${Buffer.from(catalogJS).toString('base64')}`);
const docsGroups = componentGroups.map(group => ({ ...group, items: group.items.filter(item => item.id !== 'ai-guide') })).filter(group => group.items.length);
const aliases = { 'form-detail': 'form', 'input-number': 'stepper', tabs: 'tab' };
const pages = {}, markdownSources = {};
for (const group of docsGroups) {
  for (const item of group.items) {
    let content;
    for (const name of [item.id, aliases[item.id]].filter(Boolean)) {
      try { content = await readFile(resolve(root, `docs/ui/components/${name}.md`), 'utf8'); break; }
      catch (error) { if (error.code !== 'ENOENT') throw error; }
    }
    if (!content) throw new Error(`Missing component documentation: ${item.id}`);
    content = content.replaceAll("from '@/ui'", "from '@daisu-ui/ui'").replaceAll('from "@/ui"', 'from "@daisu-ui/ui"');
    markdownSources[item.id] = content;
    pages[item.id] = markdown.render(content);
  }
}
const changelog = await readFile(resolve(root, 'packages/daisu-ui/CHANGELOG.md'), 'utf8');
for (const page of articlePages) { const content = page.id === 'changelog' ? changelog : await readFile(resolve(root, page.source), 'utf8'); markdownSources[page.id] = content; pages[page.id] = markdown.render(content); }
const packageInfo = JSON.parse(await readFile(resolve(root, 'packages/daisu-ui/package.json'), 'utf8'));
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(resolve(here, 'public'), output, { recursive: true });
// Keep the HTML, module graph and styles in the same revision on Pages/CDN caches.
const staticAssets = await Promise.all((await readdir(resolve(here, 'public'))).sort()
  .filter(name => /\.(?:html|js|css)$/.test(name))
  .map(async name => [name, await readFile(resolve(here, 'public', name), 'utf8')]));
const assetVersion = createHash('sha256');
for (const [name, source] of staticAssets) assetVersion.update(name).update('\0').update(source).update('\0');
const assetRevision = assetVersion.digest('hex').slice(0, 16);
for (const [name, source] of staticAssets) {
  await writeFile(resolve(output, name), source.replace(/(['"])(\.\/[^'"?#]+\.(?:js|css))\1/g,
    (_, quote, path) => `${quote}${path}?v=${assetRevision}${quote}`));
}
await mkdir(resolve(output, 'sources'), { recursive: true });
async function emitSource(path, key) {
  const code = await readFile(path, 'utf8');
  const language = path.endsWith('.md') ? 'markdown' : 'typescript';
  const destination = resolve(output, 'sources', key);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, code);
  await writeFile(destination + '.json', JSON.stringify({
    name: basename(path),
    path: relative(root, path),
    language,
    code,
    html: hljs.highlight(code, { language, ignoreIllegals: true }).value,
    lines: code.trimEnd().split('\n').length,
  }));
}
const sourceManifest = JSON.parse(await readFile(resolve(root, 'docs/ui/component-sources.json'), 'utf8'));
const documentationEntries = [...Object.entries(sourceManifest).map(([id, entry]) => ({ id, source: entry.doc })), ...articlePages];
const aliasesByName = createDocumentationAliases(documentationEntries);
for (const [name, id] of Object.entries(aliasesByName)) await writeFile(resolve(output, name + '.md'), exportMarkdown(markdownSources[id], id, aliasesByName));

for (const [id, entry] of Object.entries(sourceManifest)) {
  const folder = resolve(output, 'sources', id);
  await mkdir(folder, { recursive: true });
  for (const component of entry.components) {
    await emitSource(resolve(root, component.path), `${id}/${basename(component.path)}.txt`);
  }
  if (entry.demo) await emitSource(resolve(root, entry.demo), `${id}/demo.tsx.txt`);
  await emitSource(resolve(root, entry.doc), `${id}/docs.md.txt`);
}
for (const [source, filename] of [
  ['packages/daisu-ui/src/Button.tsx', 'Button.tsx.txt'],
  ['apps/demo/src/features/ui-demo/examples/button.tsx', 'button-demo.tsx.txt'],
  ['docs/ui/components/button.md', 'button.md.txt'],
]) await emitSource(resolve(root, source), filename);
const searchEntries = [...documentationGroups.flatMap(group => group.pages.filter(page => page.id).map(page => ({ ...page, group: group.label }))), ...articlePages.filter(page => !documentationGroups.some(group => group.pages.some(item => item.id === page.id))).map(page => ({ ...page, group: '工程实践' })), ...docsGroups.flatMap(group => group.items.map(page => ({ ...page, group: group.label })))];
await writeFile(resolve(output, 'search-index.json'), JSON.stringify(buildSearchIndex(markdown, markdownSources, searchEntries)));
const versions = changelogVersions(changelog, packageInfo.version);
await writeFile(resolve(output, 'content.json'), JSON.stringify({ version: packageInfo.version, versions, groups: docsGroups, pages, aliases: aliasesByName }));
for (const [source, name] of [['llms.txt', 'llms.txt'], ['llms-full.txt', 'llms-full.txt'], ['COMPONENT_AI_NOTES.md', 'component-ai-notes.txt']]) await cp(resolve(root, 'docs/ui', source), resolve(output, name));
await cp(resolve(root, 'docs/architecture/component-migration.json'), resolve(output, 'component-migration.json'));
await cp(resolve(root, 'apps/demo/h5-dist'), resolve(output, 'demo'), { recursive: true });
await prepareDemoEntryRecovery(resolve(output, 'demo'));
await mkdir(resolve(output, 'downloads'), { recursive: true });
for (const [directory, filename] of [['examples/quickstart', 'daisu-ui-quickstart.zip'], ['examples/flutter-host', 'daisu-ui-flutter-host.zip']]) await writeFile(resolve(output, 'downloads', filename), await starterArchive(resolve(root, directory)));
await checkDocumentationLinks(markdown, markdownSources, aliasesByName, async href => {
  const path = resolve(output, decodeURIComponent(href));
  if (path !== output && !path.startsWith(output + sep)) return false;
  try { return (await stat(path)).isFile(); } catch (error) { if (error.code === 'ENOENT') return false; throw error; }
});
console.log(`Documentation built: ${Object.keys(pages).length} pages, embedded Demo → ${output}`);
