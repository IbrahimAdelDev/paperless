// أدوات النص: بحث عربي متسامح، تصنيف، وتسمية تلقائية
export type Kind = 'invoice' | 'contract' | 'study' | 'cert' | 'other';

const FOLD: Record<string, string> = { أ: 'ا', إ: 'ا', آ: 'ا', ٱ: 'ا', ى: 'ي', ئ: 'ي', ؤ: 'و', ة: 'ه' };
const SKIP = /[\u0610-\u061a\u0640\u064b-\u065f\u0670\u200c-\u200f]/;

/** يرجع النص بعد التوحيد، ومعاه مكان كل حرف في النص الأصلي */
export function fold(s: string) {
  let out = '';
  const at: number[] = [];
  for (let i = 0; i < s.length; i++) {
    let c = s[i];
    if (SKIP.test(c)) continue;
    const n = c.charCodeAt(0);
    if (n >= 0x660 && n <= 0x669) c = String(n - 0x660);
    else c = FOLD[c] ?? c.toLowerCase()[0] ?? c;
    out += c;
    at.push(i);
  }
  return { out, at };
}
export const norm = (s: string) => fold(s).out.trim();

export type Snippet = { before: string; hit: string; after: string };
export function snippet(text: string, query: string): Snippet | null {
  const q = norm(query);
  if (!q) return null;
  const flat = text.replace(/\s+/g, ' ');
  const f = fold(flat);
  const i = f.out.indexOf(q);
  if (i < 0) return null;
  const a = f.at[i];
  const b = f.at[i + q.length - 1] + 1;
  let start = Math.max(0, a - 28);
  if (start > 0) start = Math.min(a, flat.indexOf(' ', start) + 1 || start);
  const end = Math.min(flat.length, b + 60);
  return { before: (start > 0 ? '… ' : '') + flat.slice(start, a), hit: flat.slice(a, b), after: flat.slice(b, end) + (end < flat.length ? ' …' : '') };
}

const WORDS: [Kind, string[]][] = [
  ['invoice', ['فاتوره', 'ايصال', 'الاجمالي', 'المبلغ', 'سداد', 'invoice', 'receipt', 'total', 'amount']],
  ['contract', ['عقد', 'الطرف الاول', 'الطرف الثاني', 'البند', 'المستاجر', 'agreement', 'contract', 'clause']],
  ['study', ['محاضره', 'ملخص', 'مساله', 'امتحان', 'قانون', 'الفصل', 'lecture', 'chapter', 'exam', 'homework']],
  ['cert', ['شهاده', 'تشهد', 'دوره', 'تدريبيه', 'certificate', 'certify', 'awarded']],
];
const STRONG = new Set(['فاتوره', 'ايصال', 'invoice', 'receipt', 'عقد', 'agreement', 'contract', 'محاضره', 'lecture', 'شهاده', 'certificate']);
export function classify(text: string): Kind {
  const t = ` ${norm(text).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  let best: Kind = 'other';
  let top = 1;
  for (const [k, list] of WORDS) {
    // الكلمة اللي بتسمّي المستند نفسه (إيصال، عقد، شهادة) كفاية لوحدها، والباقي محتاج كلمتين
    const n = list.reduce((s, w) => s + ([' ', ' ال', ' و', ' ب'].some((p) => t.includes(p + w)) ? (STRONG.has(w) ? 2 : 1) : 0), 0);
    if (n > top) { top = n; best = k; }
  }
  return best;
}
export function suggestTitle(text: string): string | null {
  for (const raw of text.split('\n').slice(0, 5)) {
    const line = raw.replace(/[^\p{L}\p{N}\s\-]/gu, ' ').replace(/\s+/g, ' ').trim();
    const letters = (line.match(/\p{L}/gu) ?? []).length;
    if (letters >= 5 && letters / line.length > 0.6) return line.split(' ').slice(0, 5).join(' ');
  }
  return null;
}
