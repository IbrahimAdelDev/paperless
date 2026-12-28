// نسخة المعاينة في المتصفح: مستندات تجريبية، والإضافات في الذاكرة فقط
import { Asset } from 'expo-asset';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import sample from '../assets/demo/ocr.json';
import type { Db, Doc, Line, NewPage } from './store';
import type { Kind } from './text';

export const demo = true;
const mem = new Map<string, string>();
const shots: Record<string, number> = {
  bill: require('../assets/demo/bill.jpg'), contract1: require('../assets/demo/contract1.jpg'), contract2: require('../assets/demo/contract2.jpg'),
  receipt: require('../assets/demo/receipt.jpg'), notes: require('../assets/demo/notes.jpg'), invoice: require('../assets/demo/invoice.jpg'), cert: require('../assets/demo/cert.jpg'),
};
export const pageUri = (file: string) => mem.get(file) ?? '';

export function seed(): Db {
  const day = 864e5, now = Date.now();
  for (const [k, v] of Object.entries(shots)) mem.set(k, Asset.fromModule(v).uri);
  const read = sample as Record<string, { text: string; lines: Line[] }>;
  const doc = (id: string, title: string, kind: Kind, folder: string | null, ago: number, files: string[], fav = false): Doc => ({
    id, title, kind, folder, fav, auto: false, created: now - ago * day,
    pages: files.map((f) => ({ id: f, file: f, w: 1240, h: 1754, status: 'done', text: read[f].text, lines: read[f].lines })),
  });
  return {
    v: 1,
    folders: [{ id: 'home', name: 'البيت', hue: 0 }, { id: 'work', name: 'الشغل', hue: 1 }, { id: 'uni', name: 'الكلية', hue: 2 }],
    settings: { theme: 'auto', lang: 'ar', autoOcr: true, autoName: true, lock: false, sort: 'new' },
    docs: [
      doc('d1', 'عقد إيجار شقة', 'contract', 'home', 0, ['contract1', 'contract2'], true),
      doc('d2', 'شركة النور للكهرباء', 'invoice', 'home', 2, ['bill']),
      doc('d3', 'ملخص الدوائر الإلكترونية', 'study', 'uni', 3, ['notes'], true),
      doc('d4', 'Invoice MS-0147', 'invoice', 'work', 6, ['invoice']),
      doc('d5', 'مكتبة الوراق', 'invoice', null, 7, ['receipt']),
      doc('d6', 'شهادة دورة التصوير', 'cert', 'work', 19, ['cert']),
    ],
  };
}
export const loadDb = async (): Promise<unknown> => null;
export function saveDb(_: string) {}

const toData = async (uri: string) => {
  const blob = await (await fetch(uri)).blob();
  return new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = no; r.readAsDataURL(blob); });
};
async function store(ctx: ReturnType<typeof ImageManipulator.manipulate>): Promise<NewPage> {
  const out = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.85, base64: true });
  const file = 'm' + Math.random().toString(36).slice(2);
  mem.set(file, out.base64 ? 'data:image/jpeg;base64,' + out.base64.replace(/^data:[^,]*,/, '') : out.uri);
  return { file, w: out.width, h: out.height };
}
export async function addImage(uri: string, w = 0, h = 0): Promise<NewPage> {
  const ctx = ImageManipulator.manipulate(uri);
  if (Math.max(w, h) > 2400) ctx.resize(w > h ? { width: 2400 } : { height: 2400 });
  return store(ctx);
}
export const rotateImage = (file: string) => store(ImageManipulator.manipulate(pageUri(file)).rotate(90));
export function removeFiles(_: string[]) {}
export const dataUri = async (file: string) => (pageUri(file).startsWith('data:') ? pageUri(file) : toData(pageUri(file)));
export const usedBytes = () => 7 * 81000;
