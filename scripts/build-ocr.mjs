// يبني assets/ocr/ocr.html: محرك OCR كامل (Tesseract + العربية + الإنجليزية) في ملف واحد يشتغل بدون إنترنت.
// التشغيل: npm run build:ocr
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const lib = safe(read('node_modules/tesseract.js/dist/tesseract.min.js').toString('utf8'));
const b64 = (p) => read(p).toString('base64');
// إصلاح خطأ في tesseract.js 7: لما اللغة تتبعت كبيانات جاهزة بيستخدم البيانات نفسها كاسم للغة
const bug = '"string"==typeof t?t:t.data})).join("+")';
const worker = read('node_modules/tesseract.js/dist/worker.min.js').toString('utf8');
if (!worker.includes(bug)) throw new Error('tesseract.js اتغيرت، راجع الإصلاح');
const workerB64 = Buffer.from(worker.replace(bug, bug.replace('t.data', 't.code'))).toString('base64');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>OCR</title></head><body>
<script>${lib}</script>
<script type="text/plain" id="worker">${workerB64}</script>
<script type="text/plain" id="core">${b64('node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js')}</script>
<script type="text/plain" id="ara">${b64('scripts/tessdata/ara.traineddata.gz')}</script>
<script type="text/plain" id="eng">${b64('scripts/tessdata/eng.traineddata.gz')}</script>
<script>
${safe(read('scripts/ocr-page.js').toString('utf8'))}
</script></body></html>`;
writeFileSync(new URL('assets/ocr/ocr.html', root), html);
console.log('ocr.html', (html.length / 1e6).toFixed(1) + ' MB');
