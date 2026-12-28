import { Image } from 'expo-image';
import { RotateCcw, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pageUri } from '../files';
import { Stage } from '../Glass';
import { pagesLabel } from '../i18n';
import { editDoc, purge, useDb } from '../store';
import { useUI } from '../theme';
import { BackButton, Button, ConfirmSheet, T, tap, toast } from '../ui';

export default function Trash({ navigation }: any) {
  const { docs } = useDb();
  const { t, c, row, lang } = useUI();
  const inset = useSafeAreaInsets();
  const [ids, setIds] = useState<string[] | null>(null);
  const [open, setOpen] = useState(false);
  const list = docs.filter((d) => d.deleted);
  const ask = (x: string[]) => { setIds(x); setOpen(true); };
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stage over={<View style={{ position: 'absolute', top: inset.top + 8, [row === 'row' ? 'left' : 'right']: 16 }}><BackButton onPress={navigation.goBack} /></View>}>
        <ScrollView contentContainerStyle={{ paddingTop: inset.top + 70, paddingBottom: inset.bottom + 40, paddingHorizontal: 20, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
          <T size={34} w={700} accessibilityRole="header">{t.trash}</T>
          <T color={c.sub} style={{ marginTop: -10, marginBottom: 8 }}>{list.length ? t.trashSub : t.trashEmpty}</T>
          {list.map((d) => (
            <View key={d.id} style={{ flexDirection: row, alignItems: 'center', gap: 14, backgroundColor: c.card, borderRadius: 24, padding: 12 }}>
              {d.pages[0] ? <Image source={{ uri: pageUri(d.pages[0].file) }} contentFit="cover" contentPosition="top" style={{ width: 50, height: 64, borderRadius: 11, backgroundColor: '#fff' }} /> : null}
              <View style={{ flex: 1 }}><T w={600} numberOfLines={1}>{d.title}</T><T size={13} color={c.sub}>{pagesLabel(d.pages.length, lang)}</T></View>
              <Pressable accessibilityRole="button" accessibilityLabel={`${t.restore} ${d.title}`} style={{ padding: 12 }} onPress={() => { tap(); editDoc(d.id, { deleted: undefined }); toast(t.restored); }}><RotateCcw size={21} color={c.accent} /></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`${t.delForever} ${d.title}`} style={{ padding: 12 }} onPress={() => { tap(); ask([d.id]); }}><Trash2 size={21} color={c.danger} /></Pressable>
            </View>
          ))}
          {list.length > 1 ? <View style={{ marginTop: 8 }}><Button plain danger label={t.emptyTrash} onPress={() => ask(list.map((d) => d.id))} /></View> : null}
        </ScrollView>
      </Stage>
      <ConfirmSheet open={open} onClose={() => setOpen(false)} title={t.confirmForever} body={t.confirmForeverBody} action={t.del} onYes={() => { if (ids) purge(ids); }} />
    </View>
  );
}
