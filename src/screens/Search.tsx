import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { Search as SearchIcon, X } from 'lucide-react-native';
import { useDeferredValue, useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pageUri } from '../files';
import { comma } from '../i18n';
import { useDb } from '../store';
import { norm, snippet, type Snippet } from '../text';
import { font, useUI } from '../theme';
import { Press, T } from '../ui';

export default function Search() {
  const { docs } = useDb();
  const { t, c, row, align, lang } = useUI();
  const inset = useSafeAreaInsets();
  const nav = useNavigation<any>();
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q.trim());
  const hits = useMemo(() => {
    const out: { key: string; doc: string; page: string; n: number; many: boolean; title: string; file: string; s: Snippet | null }[] = [];
    if (norm(dq).length < 2) return out;
    for (const d of docs) {
      if (d.deleted) continue;
      let any = false;
      d.pages.forEach((p, i) => {
        const s = snippet(p.text, dq);
        if (s) { any = true; out.push({ key: p.id, doc: d.id, page: p.id, n: i + 1, many: d.pages.length > 1, title: d.title, file: p.file, s }); }
      });
      if (!any && norm(d.title).includes(norm(dq)) && d.pages[0]) out.push({ key: d.id, doc: d.id, page: d.pages[0].id, n: 1, many: false, title: d.title, file: d.pages[0].file, s: null });
    }
    return out.slice(0, 80);
  }, [docs, dq]);
  return (
    <View style={{ flex: 1, paddingTop: inset.top + 14 }}>
      <View style={{ paddingHorizontal: 20, width: '100%', maxWidth: 760, alignSelf: 'center' }}>
        <T size={34} w={700} accessibilityRole="header">{t.search}</T>
        <View style={{ flexDirection: row, alignItems: 'center', gap: 10, height: 50, borderRadius: 25, backgroundColor: c.fill, paddingHorizontal: 17, marginTop: 10, marginBottom: 8 }}>
          <View style={{ flexShrink: 0 }}><SearchIcon size={20} color={c.sub} /></View>
          <TextInput value={q} onChangeText={setQ} placeholder={t.searchHint} placeholderTextColor={c.sub} returnKeyType="search" autoCorrect={false} accessibilityLabel={t.searchHint}
            style={[{ flex: 1, minWidth: 0, height: 50, fontSize: 17, color: c.ink, textAlign: align, padding: 0, outlineWidth: 0 }, font(400)]} />
          {q ? <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel={t.clear} onPress={() => setQ('')}><X size={19} color={c.sub} /></Pressable> : null}
        </View>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: inset.bottom + 130, gap: 12, flexGrow: 1, width: '100%', maxWidth: 760, alignSelf: 'center' }}>
        {norm(dq).length < 2 ? (
          <View style={{ paddingTop: 36 }}>
            <T size={22} w={700} center>{t.searchEmpty}</T>
            <T color={c.sub} center style={{ marginTop: 6, maxWidth: 330, alignSelf: 'center' }}>{t.searchEmptyBody}</T>
          </View>
        ) : !hits.length ? <T color={c.sub} center style={{ paddingTop: 36 }}>{t.noResults} «{dq}»</T> : hits.map((h) => (
          <Press key={h.key} scale={0.98} onPress={() => nav.navigate('Page', { doc: h.doc, page: h.page, q: dq })}>
            <View style={{ flexDirection: row, gap: 14, backgroundColor: c.card, borderRadius: 24, padding: 12 }}>
              <Image source={{ uri: pageUri(h.file) }} contentFit="cover" contentPosition="top" style={{ width: 62, height: 82, borderRadius: 13, backgroundColor: '#fff' }} />
              <View style={{ flex: 1, justifyContent: 'center' }}>
                <T size={16} w={600} numberOfLines={1}>{h.title}{h.many ? `${comma(lang)}${lang === 'ar' ? 'ص' : 'p.'} ${h.n}` : ''}</T>
                {h.s ? <T size={14} color={c.sub} numberOfLines={2}>{h.s.before}<T size={14} w={600} color="#0D1017" style={{ backgroundColor: c.marker }}>{h.s.hit}</T>{h.s.after}</T> : null}
              </View>
            </View>
          </Press>
        ))}
      </ScrollView>
    </View>
  );
}
