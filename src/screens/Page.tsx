import { Image } from 'expo-image';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Copy, Ellipsis, Highlighter, ImageDown, RotateCw, ScanText, Trash2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fail, ScanBeam, shareAs } from '../DocParts';
import { pageUri, rotateImage } from '../files';
import Glass, { Stage } from '../Glass';
import { ofLabel } from '../i18n';
import { sharePageImage } from '../pdf';
import { editPage, movePage, removePage, useDb } from '../store';
import { norm } from '../text';
import { font, useUI } from '../theme';
import { ActionSheet, BackButton, Button, ConfirmSheet, copyText, GlassButton, Segments, T, tap, toast, type Action } from '../ui';
import Zoom from '../Zoom';

export default function PageScreen({ route, navigation }: any) {
  const { doc: docId, q, text: startText } = route.params as { doc: string; page: string; q?: string; text?: boolean };
  const [pageId, setPageId] = useState<string>(route.params.page);
  const { docs } = useDb();
  const doc = docs.find((d) => d.id === docId);
  const i = doc?.pages.findIndex((p) => p.id === pageId) ?? -1;
  const page = doc?.pages[i];
  const { t, c, row, rtl, dark, lang } = useUI();
  const inset = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [view, setView] = useState<'image' | 'text'>(startText ? 'text' : 'image');
  const [mark, setMark] = useState(false);
  const [sheet, setSheet] = useState<'menu' | 'delete' | null>(null);
  const [draft, setDraft] = useState(page?.text ?? '');
  useEffect(() => { setDraft(page?.text ?? ''); }, [page?.id, page?.text]);
  if (!doc || !page) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  const k = Math.min((width - 24) / page.w, (height - inset.top - inset.bottom - 160) / page.h);
  const w = page.w * k, h = page.h * k;
  const nq = q ? norm(q) : '';
  const lines = page.lines.filter((l) => mark || (nq && norm(l.t).includes(nq)));
  const go = (d: number) => { const n = doc.pages[i + d]; if (n) setPageId(n.id); };
  const saveDraft = () => { if (draft !== page.text) editPage(docId, page.id, { text: draft, edited: true }); };
  const reread = () => { editPage(docId, page.id, { status: 'queued' }); toast(t.reading); };
  const actions: Action[] = [
    { icon: RotateCw, title: t.rotate, run: () => { rotateImage(page.file).then((n) => editPage(docId, page.id, { ...n, lines: [], status: 'queued' }), fail); } },
    { icon: ImageDown, title: t.sharePage, run: () => shareAs(() => sharePageImage(page), t.preparing) },
    { icon: ScanText, title: t.reread, run: reread },
    ...(i > 0 ? [{ icon: ArrowUp, title: t.pageUp, run: () => movePage(docId, page.id, -1) }] : []),
    ...(i < doc.pages.length - 1 ? [{ icon: ArrowDown, title: t.pageDown, run: () => movePage(docId, page.id, 1) }] : []),
    ...(doc.pages.length > 1 ? [{ icon: Trash2, title: t.delPage, danger: true, run: () => setSheet('delete') }] : []),
  ];
  const Prev = rtl ? ChevronRight : ChevronLeft, Next = rtl ? ChevronLeft : ChevronRight;
  const status = page.status === 'queued' ? t.reading : page.status === 'error' ? t.readFail : t.noText;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stage over={
        <>
          <View pointerEvents="box-none" style={{ position: 'absolute', top: inset.top + 8, left: 16, right: 16, flexDirection: row, gap: 10, alignItems: 'center' }}>
            <BackButton onPress={() => { saveDraft(); navigation.goBack(); }} />
            <View style={{ flex: 1, alignItems: 'center' }}><View style={{ width: '100%', maxWidth: 230 }}>
              <Segments glass value={view} onChange={(v) => { saveDraft(); setView(v); }} items={[{ id: 'image', label: t.image }, { id: 'text', label: t.text }]} />
            </View></View>
            <GlassButton icon={Ellipsis} label={t.more} onPress={() => setSheet('menu')} />
          </View>
          <View pointerEvents="box-none" style={{ position: 'absolute', bottom: Math.max(inset.bottom, 14) + 4, left: 20, right: 20, flexDirection: row, justifyContent: 'space-between', alignItems: 'center' }}>
            {doc.pages.length > 1 ? (
              <Glass radius={26} style={{ height: 52, flexDirection: row, alignItems: 'center', paddingHorizontal: 6 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={t.prev} disabled={i === 0} onPress={() => { tap(); saveDraft(); go(-1); }} style={{ padding: 11, opacity: i === 0 ? 0.3 : 1 }}><Prev size={22} color={c.ink} /></Pressable>
                <T size={15} w={600} center style={{ minWidth: 54 }}>{ofLabel(i + 1, doc.pages.length, lang)}</T>
                <Pressable accessibilityRole="button" accessibilityLabel={t.next} disabled={i === doc.pages.length - 1} onPress={() => { tap(); saveDraft(); go(1); }} style={{ padding: 11, opacity: i === doc.pages.length - 1 ? 0.3 : 1 }}><Next size={22} color={c.ink} /></Pressable>
              </Glass>
            ) : <View />}
            {view === 'image'
              ? <GlassButton size={52} icon={Highlighter} label={t.highlight} tint={mark ? c.solid : undefined} disabled={!page.lines.length} onPress={() => { if (!mark) toast(t.tapLine); setMark(!mark); }} />
              : <GlassButton size={52} icon={Copy} label={t.copy} disabled={!draft} onPress={() => copyText(draft, t.copied)} />}
          </View>
        </>
      }>
        {view === 'image' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: inset.top + 56, paddingBottom: inset.bottom + 66, overflow: 'hidden' }}>
            <Zoom key={page.id + page.file} width={w} height={h}>
              <View style={{ width: w, height: h, borderRadius: 14, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: c.paperEdge }}>
                <Image source={{ uri: pageUri(page.file) }} contentFit="fill" style={{ flex: 1 }} />
                {/* القلم الفسفوري: كل سطر مقروء في مكانه */}
                {lines.map((l, n) => (
                  <Pressable key={n} accessibilityLabel={l.t} onPress={() => copyText(l.t, t.copied)} style={{ position: 'absolute', left: l.x * w - 3, top: l.y * h - 2, width: l.w * w + 6, height: l.h * h + 4, borderRadius: 4, backgroundColor: c.marker, mixBlendMode: 'multiply', opacity: 0.8 }} />
                ))}
                {page.status === 'queued' ? <ScanBeam height={h} /> : null}
              </View>
            </Zoom>
          </View>
        ) : (
          <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={{ flex: 1 }}>
            <ScrollView keyboardDismissMode="interactive" contentContainerStyle={{ paddingTop: inset.top + 74, paddingBottom: inset.bottom + 100, paddingHorizontal: 16, width: '100%', maxWidth: 700, alignSelf: 'center' }}>
              <View style={{ backgroundColor: c.card, borderRadius: 26, padding: 20, minHeight: 220 }}>
                {page.text ? (
                  <>
                    <T size={13} color={c.sub} style={{ marginBottom: 8 }}>{t.editHint}</T>
                    <TextInput multiline scrollEnabled={false} value={draft} onChangeText={setDraft} onBlur={saveDraft} accessibilityLabel={t.text} keyboardAppearance={dark ? 'dark' : 'light'}
                      style={[{ fontSize: 17, lineHeight: 31, color: c.ink, padding: 0, textAlign: (page.text.match(/[\u0621-\u064a]/g) ?? []).length > page.text.length / 4 ? 'right' : 'left', textAlignVertical: 'top', outlineWidth: 0, ...(Platform.OS === 'web' ? { minHeight: draft.split('\n').length * 31 + 90 } : {}) }, font(400)]} />
                  </>
                ) : (
                  <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
                    <T w={500} center color={c.sub}>{status}</T>
                    {page.status !== 'queued' ? <Button plain icon={ScanText} label={t.reread} onPress={reread} /> : null}
                  </View>
                )}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </Stage>
      <ActionSheet open={sheet === 'menu'} onClose={() => setSheet((s) => (s === 'menu' ? null : s))} actions={actions} />
      <ConfirmSheet open={sheet === 'delete'} onClose={() => setSheet(null)} title={t.confirmPage} body={t.confirmForeverBody} action={t.del} onYes={() => { const n = doc.pages[i + 1] ?? doc.pages[i - 1]; setPageId(n.id); removePage(docId, page.id); }} />
    </View>
  );
}
