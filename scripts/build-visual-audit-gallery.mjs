import { readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const folder = resolve("artifacts/visual-audit");
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );
const names = (await readdir(folder))
  .filter((name) => /^(375|430)-(light|dark)-.*\.png$/.test(name))
  .sort();
const runs = await Promise.all(
  ["375-light", "375-dark", "430-light", "430-dark"].map(async (name) => ({
    name,
    ...JSON.parse(await readFile(resolve(folder, `${name}.json`), "utf8")),
  })),
);
const figures = (files) =>
  files
    .map(
      (name) =>
        `<figure><a href="${escape(name)}"><img loading="lazy" src="${escape(name)}" alt="${escape(name)}"></a><figcaption>${escape(name)}</figcaption></figure>`,
    )
    .join("");
const sheets = names.filter((name) => /-sheet-\d+\.png$/.test(name));
const states = names.filter((name) => /-open\.png$/.test(name));
await writeFile(
  resolve(folder, "index.html"),
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Daisu UI 样式验收截图</title><style>body{margin:24px;background:#f2f3f5;color:#1d1f29;font:15px/1.6 system-ui}main{max-width:1440px;margin:auto}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px}figure{margin:0;padding:12px;background:white;border-radius:12px}img{display:block;width:100%;height:auto}figcaption{overflow-wrap:anywhere;font-size:12px}details{margin:16px 0}a{color:#236fd4}</style><main><h1>Daisu UI 样式验收截图</h1><p>未发布 0.2.0-dev.0；H5 Chromium，375 / 430 × 812，简体中文，浅色 / 深色主题。截图用于人工审查，并非历史设计稿的像素差分基准；真机结果需另行验收。</p><ul>${runs.map((run) => `<li><a href="${run.name}.json">${run.name}</a>：${run.pages} 页，${run.reports.length} 个截图检查点，页面异常 ${run.errors.length}，对齐候选 ${run.reports.reduce((sum, report) => sum + report.issues.length, 0)}</li>`).join("")}</ul><h2>整页汇总</h2><section>${figures(sheets)}</section><h2>打开后的交互状态</h2><section>${figures(states)}</section><h2>原始截图</h2>${runs
    .map(
      (run) =>
        `<details><summary>${run.name}</summary><ul>${names
          .filter((name) => name.startsWith(run.name) && !/-sheet-/.test(name))
          .map(
            (name) => `<li><a href="${escape(name)}">${escape(name)}</a></li>`,
          )
          .join("")}</ul></details>`,
    )
    .join("")}</main></html>`,
);
console.log(`Visual audit gallery: ${folder}/index.html`);
