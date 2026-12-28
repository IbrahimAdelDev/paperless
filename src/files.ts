// تخزين الصور وقاعدة البيانات على الجهاز
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { Db, NewPage } from './store';

const dir = new Directory(Paths.document, 'pages');
const main = new File(Paths.document, 'db.json');
const backup = new File(Paths.document, 'db.backup.json');
if (!dir.exists) dir.create({ intermediates: true });

export const demo = false;
export const seed = (): Db | null => null;

// بنخزن اسم الملف بس، لأن مسار التطبيق على الآيفون بيتغير مع كل تحديث
export const pageUri = (file: string) => new File(dir, file).uri;

export async function loadDb(): Promise<unknown> {
  for (const f of [main, backup]) {
    try { if (f.exists) return JSON.parse(await f.text()); } catch {}
  }
  return null;
}
export function saveDb(json: string) {
  try {
    if (main.exists) {
      if (backup.exists) backup.delete();
      main.copySync(backup);
    }
    main.writeSync(json);
  } catch (e) { console.warn('saveDb', e); }
}
async function store(ctx: ReturnType<typeof ImageManipulator.manipulate>): Promise<NewPage> {
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
  const name = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.jpg`;
  await new File(out.uri).move(new File(dir, name));
  return { file: name, w: out.width, h: out.height };
}
/** ينسخ الصورة جوه التطبيق بحجم مناسب للقراءة وللمساحة */
export async function addImage(uri: string, w?: number, h?: number): Promise<NewPage> {
  if (!w || !h) {
    const probe = await ImageManipulator.manipulate(uri).renderAsync();
    w = probe.width; h = probe.height;
  }
  const ctx = ImageManipulator.manipulate(uri);
  if (Math.max(w, h) > 2400) ctx.resize(w > h ? { width: 2400 } : { height: 2400 });
  return store(ctx);
}
export async function rotateImage(file: string): Promise<NewPage> {
  const page = await store(ImageManipulator.manipulate(pageUri(file)).rotate(90));
  removeFiles([file]);
  return page;
}
export function removeFiles(files: string[]) {
  for (const f of files) { try { const x = new File(dir, f); if (x.exists) x.delete(); } catch {} }
}
export const dataUri = async (file: string) => 'data:image/jpeg;base64,' + (await new File(dir, file).base64());
export const usedBytes = () => { try { return dir.size ?? 0; } catch { return 0; } };
