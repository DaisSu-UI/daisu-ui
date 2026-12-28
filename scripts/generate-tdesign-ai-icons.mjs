import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = process.argv[2];
if (!source) throw new Error('请传入已解压的 tdesign-icons-svg npm 包目录。');

const { name, version } = JSON.parse(await readFile(resolve(source, 'package.json'), 'utf8'));
if (name !== 'tdesign-icons-svg' || version !== '0.4.8') {
  throw new Error('请使用 tdesign-icons-svg@0.4.8。');
}

const outlined = [
  'ai', 'ai-1', 'ai-article', 'ai-book-open', 'ai-chart-bar', 'ai-coordinate-system',
  'ai-cut', 'ai-edit', 'ai-edit-1', 'ai-education', 'ai-git-branch', 'ai-image',
  'ai-image-1', 'ai-layout', 'ai-music', 'ai-screenshot', 'ai-search', 'ai-terminal',
  'ai-terminal-1', 'ai-textformat-italic', 'ai-tool', 'ai-video', 'robot', 'robot-1', 'robot-2',
];
const outlineOnly = new Set(['ai', 'ai-cut', 'ai-screenshot', 'ai-textformat-italic']);
const filled = outlined.filter(icon => !outlineOnly.has(icon)).map(icon => `${icon}-filled`);

function normalize(svg, icon) {
  const match = svg.trim().match(/^<svg\s+([^>]+)>([\s\S]+)<\/svg>$/);
  const box = match?.[1].match(/\bview-?box="0 0 (24|25) (24|25)"/i);
  if (!box) throw new Error(`图标 ${icon} 的 viewBox 不符合预期。`);

  const body = match[2]
    .replace(/\s+id="[^"]+"/g, '')
    // 上游 ai-search 的裁剪引用缺少定义，保留图形本身。
    .replace(/\s+clip-path="url\(#clip0_365_141\)"/g, '')
    .replace(/ fill="transparent"/g, ' fill="none"');
  const width = Number(box[1]);
  const height = Number(box[2]);
  const scale = 24 / Math.max(width, height);
  const x = (24 - width * scale) / 2;
  const y = (24 - height * scale) / 2;
  const transform = scale === 1 ? '' : ` transform="matrix(${scale} 0 0 ${scale} ${x} ${y})"`;
  return `<g fill="none"${transform}>${body}</g>`;
}

const icons = {};
for (const icon of [...outlined, ...filled]) {
  const svg = await readFile(resolve(source, 'src', `${icon}.svg`), 'utf8');
  const exportName = icon === 'robot' ? 'tdesign-robot' : icon;
  icons[exportName] = normalize(svg, icon);
}

const output = fileURLToPath(new URL('../packages/daisu-ui/src/icons/', import.meta.url));
await writeFile(resolve(output, 'tdesign-ai.ts'),
  '// 由 scripts/generate-tdesign-ai-icons.mjs 从 tdesign-icons-svg 0.4.8 生成。\n' +
  '// Copyright (c) 2021-present TDesign，MIT 许可见 LICENSE.tdesign。\n' +
  `export const tdesignAiIconPaths = ${JSON.stringify(icons, null, 2)} as const;\n`);
await writeFile(resolve(output, 'LICENSE.tdesign'), await readFile(resolve(source, 'LICENSE')));
console.log(`已生成 ${outlined.length} 个描边图标和 ${filled.length} 个填充图标。`);
