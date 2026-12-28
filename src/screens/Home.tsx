import { ArrowDownAZ, Clock3, Images, ScanLine } from 'lucide-react-native';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DocCard, DocMenu, useCapture } from '../DocParts';
import { demo } from '../files';
import { setSettings, useDb, type Doc } from '../store';
import type { Kind } from '../text';
import { useUI } from '../theme';
import { Button, GlassButton, Press, T } from '../ui';

export const sorted = (docs: Doc[], by: 'new' | 'name') => [...docs].sort((a, b) => (by === 'name' ? a.title.localeCompare(b.title, 'ar') : b.created - a.created));
export function useGrid() {
  const { width } = useWindowDimensions();
  const cols = width > 900 ? 5 : width > 620 ? 4 : 2;
  return { cols, w: Math.floor((Math.min(width, 1100) - 40 - 16 * (cols - 1)) / cols) };
}

export default function Home() {
  const { docs, settings } = useDb();
  const { c, t, row, rtl } = useUI();
  const inset = useSafeAreaInsets();
  const go = useCapture();
  const { cols, w } = useGrid();
  const [filter, setFilter] = useState<'all' | 'fav' | Kind>('all');
  const [menu, setMenu] = useState<string | null>(null);
  const chips = useRef<ComponentRef<typeof ScrollView>>(null);
  const live = useMemo(() => docs.filter((d) => !d.deleted), [docs]);
  const kinds = (['invoice', 'contract', 'study', 'cert', 'other'] as Kind[]).filter((k) => live.some((d) => d.kind === k));
  const tabs = ['all', ...(live.some((d) => d.fav) ? ['fav'] : []), ...kinds] as (typeof filter)[];
  const active = tabs.includes(filter) ? filter : 'all';
  const list = sorted(live.filter((d) => active === 'all' || (active === 'fav' ? d.fav : d.kind === active)), settings.sort);
  const byName = settings.sort === 'name';

  if (!live.length) {
    return (
      <View style={{ flex: 1, paddingTop: inset.top + 14, paddingHorizontal: 20 }}>
        <T size={34} w={700} accessibilityRole="header">{t.docs}</T>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 130 }}>
          <View style={{ width: 128, height: 164, borderRadius: 20, backgroundColor: c.card, boxShadow: c.lift, borderWidth: 1, borderColor: c.paperEdge, padding: 20, gap: 11, overflow: 'hidden' }}>
            {[1, 0.7, 0.9, 0.55, 0.8].map((k, i) => <View key={i} style={{ height: 7, borderRadius: 4, width: `${k * 100}%`, alignSelf: rtl ? 'flex-end' : 'flex-start', backgroundColor: i === 1 ? c.marker : c.lens }} />)}
            <View style={{ position: 'absolute', left: 0, right: 0, top: 104, height: 3, backgroundColor: c.solid }} />
          </View>
          <T size={24} w={700} center style={{ marginTop: 28 }}>{t.emptyTitle}</T>
          <T color={c.sub} center style={{ marginTop: 6, marginBottom: 24, maxWidth: 320 }}>{t.emptyBody}</T>
          <View style={{ gap: 10, alignSelf: 'stretch', maxWidth: 340, width: '100%', marginHorizontal: 'auto' }}>
            <Button icon={ScanLine} label={t.scan} onPress={() => go('scan')} />
            <Button plain icon={Images} label={t.importPhotos} onPress={() => go('photos')} />
          </View>
        </View>
      </View>
    );
  }
  return (
    <>
      <FlatList
        key={cols} data={list} numColumns={cols} keyExtractor={(d) => d.id} showsVerticalScrollIndicator={false}
        columnWrapperStyle={{ flexDirection: row, gap: 16, paddingHorizontal: 20 }}
        contentContainerStyle={{ paddingTop: inset.top + 14, paddingBottom: inset.bottom + 130, rowGap: 24, width: '100%', maxWidth: 1100, alignSelf: 'center' }}
        ListHeaderComponent={
          <View style={{ marginBottom: -4 }}>
            <View style={{ flexDirection: row, alignItems: 'center', gap: 10, paddingHorizontal: 20 }}>
              <T size={34} w={700} accessibilityRole="header" style={{ flex: 1 }}>{t.docs}</T>
              <GlassButton icon={byName ? ArrowDownAZ : Clock3} label={`${t.sort}: ${byName ? t.sortName : t.sortNew}`} onPress={() => setSettings({ sort: byName ? 'new' : 'name' })} />
              <GlassButton icon={Images} label={t.importPhotos} onPress={() => go('photos')} />
            </View>
            {demo ? <T size={13} color={c.sub} style={{ paddingHorizontal: 20 }}>{t.demo}</T> : null}
            <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} onContentSizeChange={() => { if (rtl) chips.current?.scrollToEnd({ animated: false }); }}
              contentContainerStyle={{ flexDirection: row, gap: 8, paddingHorizontal: 20, paddingVertical: 14, flexGrow: 1 }}>
              {tabs.map((k) => {
                const on = k === active;
                return (
                  <Press key={k} onPress={() => setFilter(k)} accessibilityState={{ selected: on }}>
                    <View style={{ height: 38, borderRadius: 19, paddingHorizontal: 17, justifyContent: 'center', backgroundColor: on ? c.ink : c.fill }}>
                      <T size={14.5} w={on ? 600 : 500} color={on ? c.bg : c.ink}>{t[k]}</T>
                    </View>
                  </Press>
                );
              })}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => <DocCard doc={item} width={w} onMenu={() => setMenu(item.id)} />}
      />
      <DocMenu doc={docs.find((d) => d.id === menu)} open={!!menu} onClose={() => setMenu(null)} />
    </>
  );
}
