import { useSyncExternalStore } from 'react';
import { loadDb, removeFiles, saveDb, seed } from './files';
import type { Lang } from './i18n';
import { classify, suggestTitle, type Kind } from './text';

export type Line = { t: string; x: number; y: number; w: number; h: number };
export type Page = { id: string; file: string; w: number; h: number; status: 'idle' | 'queued' | 'done' | 'error'; text: string; lines: Line[]; edited?: boolean };
export type Doc = { id: string; title: string; auto: boolean; kind: Kind; folder: string | null; fav: boolean; created: number; deleted?: number; pages: Page[] };
export type Folder = { id: string; name: string; hue: number };
export type Settings = { theme: 'auto' | 'light' | 'dark'; lang: Lang; autoOcr: boolean; autoName: boolean; lock: boolean; sort: 'new' | 'name' };
export type Db = { v: 1; docs: Doc[]; folders: Folder[]; settings: Settings };

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const initial: Db = { v: 1, docs: [], folders: [], settings: { theme: 'auto', lang: 'ar', autoOcr: true, autoName: true, lock: false, sort: 'new' } };

let db: Db = initial;
let timer: ReturnType<typeof setTimeout> | undefined;
const subs = new Set<() => void>();

export const getDb = () => db;
export function useDb(): Db {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, getDb, getDb);
}
export function flush() {
  if (!timer) return;
  clearTimeout(timer);
  timer = undefined;
  saveDb(JSON.stringify(db));
}
function set(next: Partial<Db>) {
  db = { ...db, ...next };
  subs.forEach((f) => f());
  clearTimeout(timer);
  timer = setTimeout(flush, 400);
}

export async function boot() {
  const raw = await loadDb();
  const saved = raw ? (raw as Db) : seed();
  if (saved) db = { ...initial, ...saved, settings: { ...initial.settings, ...saved.settings } };
  // المحذوفات اللي عدّى عليها 30 يوم
  const limit = Date.now() - 30 * 864e5;
  purge(db.docs.filter((d) => d.deleted && d.deleted < limit).map((d) => d.id));
  subs.forEach((f) => f());
}

export const setSettings = (s: Partial<Settings>) => set({ settings: { ...db.settings, ...s } });
const patch = (id: string, f: (d: Doc) => Doc) => set({ docs: db.docs.map((d) => (d.id === id ? f(d) : d)) });
export const editDoc = (id: string, p: Partial<Doc>) => patch(id, (d) => ({ ...d, ...p }));

export type NewPage = { file: string; w: number; h: number };
const asPage = (p: NewPage): Page => ({ id: uid(), ...p, status: db.settings.autoOcr ? 'queued' : 'idle', text: '', lines: [] });

export function createDoc(pages: NewPage[], title: string, folder: string | null = null) {
  const doc: Doc = { id: uid(), title, auto: true, kind: 'other', folder, fav: false, created: Date.now(), pages: pages.map(asPage) };
  set({ docs: [doc, ...db.docs] });
  return doc.id;
}
export const addPages = (id: string, pages: NewPage[]) => patch(id, (d) => ({ ...d, pages: [...d.pages, ...pages.map(asPage)] }));

export function editPage(docId: string, pageId: string, p: Partial<Page>) {
  patch(docId, (d) => {
    const pages = d.pages.map((x) => (x.id === pageId ? { ...x, ...p } : x));
    const next = { ...d, pages };
    if (p.status === 'done') {
      const text = pages.map((x) => x.text).join('\n');
      next.kind = classify(text);
      if (d.auto && db.settings.autoName && pages[0].id === pageId) {
        const t = suggestTitle(pages[0].text);
        if (t) { next.title = t; next.auto = false; }
      }
    }
    return next;
  });
}
export function removePage(docId: string, pageId: string) {
  const page = db.docs.find((d) => d.id === docId)?.pages.find((p) => p.id === pageId);
  patch(docId, (d) => ({ ...d, pages: d.pages.filter((p) => p.id !== pageId) }));
  if (page) removeFiles([page.file]);
}
export function movePage(docId: string, pageId: string, by: number) {
  patch(docId, (d) => {
    const pages = [...d.pages];
    const i = pages.findIndex((p) => p.id === pageId);
    const j = i + by;
    if (i < 0 || j < 0 || j >= pages.length) return d;
    [pages[i], pages[j]] = [pages[j], pages[i]];
    return { ...d, pages };
  });
}
export function purge(ids: string[]) {
  if (!ids.length) return;
  removeFiles(db.docs.filter((d) => ids.includes(d.id)).flatMap((d) => d.pages.map((p) => p.file)));
  set({ docs: db.docs.filter((d) => !ids.includes(d.id)) });
}
export function addFolder(name: string) {
  const f = { id: uid(), name, hue: db.folders.length % 5 };
  set({ folders: [...db.folders, f] });
  return f.id;
}
export const renameFolder = (id: string, name: string) => set({ folders: db.folders.map((f) => (f.id === id ? { ...f, name } : f)) });
export const removeFolder = (id: string) =>
  set({ folders: db.folders.filter((f) => f.id !== id), docs: db.docs.map((d) => (d.folder === id ? { ...d, folder: null } : d)) });
