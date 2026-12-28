import type { Doc } from './store';
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** صفحات A4، والنص المقروء مرسوم تحت الصورة في مكانه بالظبط عشان الـPDF يتبحث فيه ويتنسخ منه */
export function pdfHtml(doc: Doc, images: string[], ios: boolean) {
  const [W, H, unit] = ios ? [595, 841, 'px'] : [210, 296.8, 'mm'];
  const body = doc.pages.map((p, i) => {
    const k = Math.min(W / p.w, H / p.h);
    const w = p.w * k, h = p.h * k;
    const lines = p.lines.map((l) => {
      const rtl = /[\u0621-\u064a]/.test(l.t);
      const side = rtl ? `right:${((1 - l.x - l.w) * w).toFixed(2)}${unit}` : `left:${(l.x * w).toFixed(2)}${unit}`;
      return `<p dir="${rtl ? 'rtl' : 'ltr'}" style="${side};top:${(l.y * h).toFixed(2)}${unit};font-size:${(l.h * h * 0.7).toFixed(2)}${unit}">${esc(l.t)}</p>`;
    }).join('');
    return `<section><div style="width:${w}${unit};height:${h}${unit};left:${(W - w) / 2}${unit};top:${(H - h) / 2}${unit}">${lines}<img src="${images[i]}"></div></section>`;
  }).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(doc.title)}</title><style>
@page{size:${ios ? '595px 842px' : 'A4'};margin:0}*{margin:0;padding:0}html,body{width:${W}${unit}}
section{position:relative;width:${W}${unit};height:${H}${unit};overflow:hidden;page-break-after:always}section:last-child{page-break-after:auto}
div{position:absolute}p{position:absolute;white-space:nowrap;line-height:1.2;font-family:sans-serif;color:#000}img{position:absolute;inset:0;width:100%;height:100%}
</style></head><body>${body}</body></html>`;
}
