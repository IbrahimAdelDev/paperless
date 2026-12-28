import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { Copy, FileText, Folder as FolderIcon, FolderPlus, Images, Pencil, Printer, ScanLine, Share, Star, StarOff, Trash2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, View } from 'react-native';
import { capture } from './capture';
import { pageUri } from './files';
import { comma, dateLabel, pagesLabel } from './i18n';
import { printDoc, sharePdf } from './pdf';
import { addFolder, addPages, createDoc, editDoc, getDb, useDb, type Doc } from './store';
import { HUES, useUI } from './theme';
import { ActionSheet, copyText, Press, PromptSheet, T, toast, type Action } from './ui';

export const fail = (e: unknown) => {
  const { lang } = getDb().settings;
  const m = String((e as Error)?.message ?? e);
  import('./i18n').then(({ strings }) => toast(m === 'app-only' ? strings[lang].appOnly : m === 'camera' ? strings[lang].camDenied : strings[lang].failed));
  if (m !== 'app-only') console.warn(e);
};

export function useCapture() {
  const nav = useNavigation<any>();
  const { t, lang } = useUI();
  return async (from: 'scan' | 'photos', to: { doc?: string; folder?: string | null } = {}) => {
    try {
      const pages = await capture(from, () => toast(t.importing));
      if (!pages.length) return;
      if (to.doc) addPages(to.doc, pages);
      else nav.navigate('Doc', { id: createDoc(pages, `${t.newDoc} ${dateLabel(Date.now(), lang)}`, to.folder ?? null) });
    } catch (e) { fail(e); }
  };
}
export function CaptureSheet({ open, onClose, to }: { open: boolean; onClose: () => void; to?: { doc?: string; folder?: string | null } }) {
  const { t, c } = useUI();
  const go = useCapture();
  return (
    <ActionSheet open={open} onClose={onClose} title={to?.doc ? t.addPages : undefined} actions={[
      { icon: ScanLine, iconColor: c.accent, title: t.scan, sub: t.scanSub, run: () => go('scan', to) },
      { icon: Images, iconColor: c.accent, title: t.importPhotos, sub: t.importSub, run: () => go('photos', to) },
    ]} />
  );
}

/** خط المسح: بيتحرك على الصفحة طول ما المحرك بيقرأها */
export function ScanBeam({ height }: { height: number }) {
  const { c } = useUI();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const step = (toValue: number) => Animated.timing(v, { toValue, duration: 1500, useNativeDriver: Platform.OS !== 'web' });
    const a = Animated.loop(Animated.sequence([step(1), step(0)]));
    a.start();
    return () => a.stop();
  }, []);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 2.5, backgroundColor: c.solid, boxShadow: `0 0 16px 5px ${c.solid}66`, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [4, Math.max(4, height - 8)] }) }] }} />
  );
}

export function DocCard({ doc, width, onMenu }: { doc: Doc; width: number; onMenu: () => void }) {
  const nav = useNavigation<any>();
  const { c, row, lang, start } = useUI();
  const h = Math.round(width * 1.26);
  const first = doc.pages[0];
  const busy = doc.pages.some((p) => p.status === 'queued');
  return (
    <Press accessibilityLabel={doc.title} onPress={() => nav.navigate('Doc', { id: doc.id })} onLongPress={onMenu} style={{ width }}>
      <View style={{ height: h }}>
        {doc.pages.length > 1 ? <View style={{ position: 'absolute', top: -6, left: 10, right: 10, height: 40, borderRadius: 14, backgroundColor: c.card, borderWidth: 1, borderColor: c.paperEdge }} /> : null}
        <View style={{ flex: 1, borderRadius: 18, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: c.paperEdge }}>
          {first ? <Image source={{ uri: pageUri(first.file) }} contentFit="cover" contentPosition="top" transition={150} style={{ flex: 1 }} /> : null}
          {busy ? <ScanBeam height={h} /> : null}
        </View>
        {doc.fav ? <View style={{ position: 'absolute', bottom: 9, [start]: 9, width: 28, height: 28, borderRadius: 14, backgroundColor: c.marker, alignItems: 'center', justifyContent: 'center' }}><Star size={15} color="#0D1017" fill="#0D1017" /></View> : null}
      </View>
      <T size={15} w={600} numberOfLines={1} style={{ marginTop: 9, marginHorizontal: 3 }}>{doc.title}</T>
      <View style={{ flexDirection: row, marginHorizontal: 3 }}><T size={13} color={c.sub} numberOfLines={1}>{pagesLabel(doc.pages.length, lang)}{comma(lang)}{dateLabel(doc.created, lang)}</T></View>
    </Press>
  );
}

export function shareAs(f: () => Promise<void>, msg: string) { toast(msg); f().catch(fail); }

export function DocMenu({ doc, open, onClose, onDeleted, brief }: { doc?: Doc; open: boolean; onClose: () => void; onDeleted?: () => void; brief?: boolean }) {
  const { t, c } = useUI();
  const [last, setLast] = useState<Doc | undefined>(doc);
  const [mode, setMode] = useState<'rename' | 'move' | 'folder' | null>(null);
  const { folders } = useDb();
  useEffect(() => { if (doc) setLast(doc); }, [doc]);
  const d = doc ?? last;
  if (!d) return null;
  const actions: Action[] = [
    ...(brief ? [] : [{ icon: Share, title: t.sharePdf, sub: t.sharePdfSub, run: () => shareAs(() => sharePdf(d), t.preparing) }]),
    { icon: Printer, title: t.print, run: () => shareAs(() => printDoc(d), t.preparing) },
    { icon: Copy, title: t.copyAll, run: () => { const s = d.pages.map((p) => p.text).filter(Boolean).join('\n\n'); s ? copyText(s, t.copied) : toast(t.noText); } },
    { icon: d.fav ? StarOff : Star, title: d.fav ? t.delFav : t.addFav, run: () => editDoc(d.id, { fav: !d.fav }) },
    { icon: Pencil, title: t.rename, run: () => setMode('rename') },
    { icon: FolderIcon, title: t.move, sub: folders.find((f) => f.id === d.folder)?.name, run: () => setMode('move') },
    { icon: Trash2, title: t.delDoc, danger: true, run: () => {
      onDeleted?.();
      editDoc(d.id, { deleted: Date.now() });
      toast(t.deleted, t.undo, () => editDoc(d.id, { deleted: undefined }));
    } },
  ];
  return (
    <>
      <ActionSheet open={open} onClose={onClose} title={d.title} actions={actions} />
      <PromptSheet open={mode === 'rename'} onClose={() => setMode(null)} title={t.rename} value={d.title} onSave={(title) => editDoc(d.id, { title, auto: false })} />
      <ActionSheet open={mode === 'move'} onClose={() => setMode((m) => (m === 'move' ? null : m))} title={t.move} actions={[
        ...folders.map((f) => ({ icon: FolderIcon, iconColor: HUES[f.hue], title: f.name, run: () => editDoc(d.id, { folder: f.id }) })),
        ...(d.folder ? [{ icon: FileText, title: t.noFolder, run: () => editDoc(d.id, { folder: null }) }] : []),
        { icon: FolderPlus, iconColor: c.accent, title: t.newFolder, run: () => setMode('folder') },
      ]} />
      <PromptSheet open={mode === 'folder'} onClose={() => setMode(null)} title={t.newFolder} value="" onSave={(n) => editDoc(d.id, { folder: addFolder(n) })} />
    </>
  );
}
