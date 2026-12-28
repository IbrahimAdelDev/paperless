import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { FolderPlus } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pageUri } from '../files';
import { docsLabel } from '../i18n';
import { addFolder, useDb } from '../store';
import { HUES, useUI } from '../theme';
import { GlassButton, Press, PromptSheet, T } from '../ui';
import { useGrid } from './Home';

export default function Folders() {
  const { docs, folders } = useDb();
  const { t, row, c, lang, start } = useUI();
  const inset = useSafeAreaInsets();
  const nav = useNavigation<any>();
  const { w } = useGrid();
  const [add, setAdd] = useState(false);
  const live = docs.filter((d) => !d.deleted);
  const loose = live.filter((d) => !d.folder);
  const items = [...folders.map((f) => ({ id: f.id, name: f.name, color: HUES[f.hue], docs: live.filter((d) => d.folder === f.id) })), ...(loose.length ? [{ id: 'none', name: t.noFolder, color: '#7A8193', docs: loose }] : [])];
  return (
    <>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: inset.top + 14, paddingBottom: inset.bottom + 130, paddingHorizontal: 20, width: '100%', maxWidth: 1100, alignSelf: 'center' }}>
        <View style={{ flexDirection: row, alignItems: 'center', marginBottom: 20 }}>
          <T size={34} w={700} accessibilityRole="header" style={{ flex: 1 }}>{t.folders}</T>
          <GlassButton icon={FolderPlus} label={t.newFolder} onPress={() => setAdd(true)} />
        </View>
        <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 16, rowGap: 24 }}>
          {items.map((f) => (
            <Press key={f.id} accessibilityLabel={f.name} style={{ width: w }} onPress={() => nav.navigate('Folder', { id: f.id })}>
              {/* ملف كرتون: لسان فوق، والأوراق طالعة منه */}
              <View style={{ height: w * 0.86 }}>
                <View style={{ position: 'absolute', top: 0, [start]: 0, width: '46%', height: 40, borderRadius: 14, backgroundColor: f.color }} />
                <View style={{ position: 'absolute', top: 13, left: 0, right: 0, bottom: 0, borderRadius: 20, backgroundColor: f.color }} />
                {f.docs.slice(0, 3).reverse().map((d, i, a) => {
                  const k = a.length - 1 - i;
                  return (
                    <View key={d.id} style={{ position: 'absolute', top: 24 - k * 3, left: '14%', right: '14%', height: w * 0.6, borderRadius: 10, overflow: 'hidden', backgroundColor: '#fff', transform: [{ rotate: `${[0, 4, -5][k]}deg` }] }}>
                      {d.pages[0] ? <Image source={{ uri: pageUri(d.pages[0].file) }} contentFit="cover" contentPosition="top" style={{ flex: 1 }} /> : null}
                    </View>
                  );
                })}
                <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%', borderRadius: 20, backgroundColor: f.color, borderTopWidth: 1.2, borderTopColor: 'rgba(255,255,255,0.45)' }} />
              </View>
              <T size={16} w={600} numberOfLines={1} style={{ marginTop: 9, marginHorizontal: 3 }}>{f.name}</T>
              <T size={13} color={c.sub} style={{ marginHorizontal: 3 }}>{docsLabel(f.docs.length, lang)}</T>
            </Press>
          ))}
          <Press style={{ width: w }} onPress={() => setAdd(true)}>
            <View style={{ height: w * 0.86 - 13, marginTop: 13, borderRadius: 20, borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.faint, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <FolderPlus size={26} color={c.sub} strokeWidth={1.8} />
              <T size={14.5} w={500} color={c.sub} center>{t.newFolder}</T>
            </View>
          </Press>
        </View>
      </ScrollView>
      <PromptSheet open={add} onClose={() => setAdd(false)} title={t.folderName} value="" onSave={addFolder} />
    </>
  );
}
