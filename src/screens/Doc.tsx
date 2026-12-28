import { Image } from 'expo-image';
import { Ellipsis, FilePlus2, ScanText, Share } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaptureSheet, DocMenu, ScanBeam, shareAs } from '../DocParts';
import { pageUri } from '../files';
import Glass, { Stage } from '../Glass';
import { comma, dateLabel, ofLabel, pagesLabel } from '../i18n';
import { sharePdf } from '../pdf';
import { useDb } from '../store';
import { useUI } from '../theme';
import { BackButton, GlassButton, Press, T } from '../ui';

export default function DocScreen({ route, navigation }: any) {
  const { docs } = useDb();
  const doc = docs.find((d) => d.id === route.params.id);
  const { t, c, row, lang } = useUI();
  const inset = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [menu, setMenu] = useState(false);
  const [add, setAdd] = useState(false);
  if (!doc) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  const w = Math.min(width - 32, 640);
  const waiting = doc.pages.findIndex((p) => p.status === 'queued');
  const tools = [
    { icon: ScanText, label: t.text, run: () => doc.pages[0] && navigation.navigate('Page', { doc: doc.id, page: doc.pages[0].id, text: true }) },
    { icon: FilePlus2, label: t.addPages, run: () => setAdd(true) },
    { icon: Share, label: t.share, run: () => shareAs(() => sharePdf(doc), t.preparing) },
  ];
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stage over={
        <>
          <View pointerEvents="box-none" style={{ position: 'absolute', top: inset.top + 8, left: 16, right: 16, flexDirection: row, gap: 10, alignItems: 'center' }}>
            <BackButton onPress={navigation.goBack} />
            <View style={{ flex: 1, alignItems: 'center' }} pointerEvents="none">
              <Glass radius={23} style={{ minHeight: 46, paddingHorizontal: 20, justifyContent: 'center', maxWidth: '100%' }}><T size={15.5} w={600} numberOfLines={1} center>{doc.title}</T></Glass>
            </View>
            <GlassButton icon={Ellipsis} label={t.more} onPress={() => setMenu(true)} />
          </View>
          <View pointerEvents="box-none" style={{ position: 'absolute', bottom: Math.max(inset.bottom, 14) + 4, left: 24, right: 24, alignItems: 'center' }}>
            <Glass radius={33} style={{ height: 66, flexDirection: row, paddingHorizontal: 8, width: '100%', maxWidth: 420 }}>
              {tools.map(({ icon: Icon, label, run }) => (
                <Press key={label} accessibilityLabel={label} onPress={run} style={{ flex: 1, justifyContent: 'center' }}>
                  <View style={{ alignItems: 'center', gap: 1 }}><Icon size={23} color={c.ink} strokeWidth={1.9} /><T size={12} w={500} center numberOfLines={1}>{label}</T></View>
                </Press>
              ))}
            </Glass>
          </View>
        </>
      }>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: inset.top + 68, paddingBottom: inset.bottom + 110, alignItems: 'center', gap: 16 }}>
          <T size={13.5} color={c.sub} center>
            {waiting >= 0 ? `${t.reading} ${ofLabel(waiting + 1, doc.pages.length, lang)}` : `${pagesLabel(doc.pages.length, lang)}${comma(lang)}${dateLabel(doc.created, lang)}`}
          </T>
          {doc.pages.map((p, i) => {
            const h = (w * p.h) / p.w;
            return (
              <Press key={p.id} scale={0.985} accessibilityLabel={ofLabel(i + 1, doc.pages.length, lang)} onPress={() => navigation.navigate('Page', { doc: doc.id, page: p.id })}>
                <View style={{ width: w, height: h, borderRadius: 20, overflow: 'hidden', backgroundColor: '#fff', borderWidth: 1, borderColor: c.paperEdge }}>
                  <Image source={{ uri: pageUri(p.file) }} contentFit="fill" style={{ flex: 1 }} />
                  {i === waiting ? <ScanBeam height={h} /> : null}
                </View>
              </Press>
            );
          })}
        </ScrollView>
      </Stage>
      <DocMenu brief doc={doc} open={menu} onClose={() => setMenu(false)} onDeleted={() => navigation.popToTop()} />
      <CaptureSheet open={add} onClose={() => setAdd(false)} to={{ doc: doc.id }} />
    </View>
  );
}
