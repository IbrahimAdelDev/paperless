// يحوّل ناتج expo export لصفحة تشتغل من أي مسار (روابط نسبية وأسماء ملفات قصيرة)
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
const out = 'preview';
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'files'), { recursive: true });
const js = readdirSync('dist/_expo/static/js/web').map((f) => join('dist/_expo/static/js/web', f)).sort((a, b) => readFileSync(b).length - readFileSync(a).length)[0];
let code = readFileSync(js, 'utf8');
const seen = new Set();
code = code.replace(/"\/assets\/[^"]+\.[a-z0-9]+"/g, (m) => {
  const p = m.slice(1, -1);
  const name = basename(p).replace(/\.[0-9a-f]{32}(?=\.)/, '');
  if (!seen.has(name)) { seen.add(name); cpSync(join('dist', p), join(out, 'files', name)); }
  return `"files/${name}"`;
});
writeFileSync(join(out, 'files', 'app.js'), code);
const desc = 'Paperless, a document scanner app for iPhone and Android, running in the browser with sample documents. Browse documents and folders, search Arabic and English text inside pages, import a photo and read its text on the device. iOS style Liquid Glass bars, light and dark.';
writeFileSync(join(out, 'index.html'), `<!DOCTYPE html>
<html lang="ar"><head><meta charset="utf-8"><title>Paperless</title>
<meta name="claude:search" content="${desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{height:100%;margin:0;background:#F1F2F6}@media(prefers-color-scheme:dark){html,body{background:#000}}body{overflow:hidden}#root{display:flex;height:100%;flex:1}input,textarea{outline:none}button:focus-visible,[role=button]:focus-visible,[role=tab]:focus-visible{outline:2px solid #5670FF;outline-offset:2px}</style>
</head><body><div id="root"></div><script src="files/app.js" defer></script></body></html>
`);
console.log([...seen].join(' '));
