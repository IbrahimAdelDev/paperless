import { useNavigation } from '@react-navigation/native';
import { Fingerprint, HardDrive, Languages, ScanText, Sparkles, Trash2 } from 'lucide-react-native';
import { useMemo } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { demo, usedBytes } from '../files';
import { docsLabel, sizeLabel } from '../i18n';
import { canLock, unlock } from '../lock';
import { setSettings, useDb } from '../store';
import { useUI } from '../theme';
import { Group, Row, Segments, Switch, T, toast } from '../ui';

export default function Settings() {
  const { settings: s, docs } = useDb();
  const { t, c, lang, row } = useUI();
  const inset = useSafeAreaInsets();
  const nav = useNavigation<any>();
  const bytes = useMemo(usedBytes, [docs]);
  const trash = docs.filter((d) => d.deleted).length;
  const setLock = async (on: boolean) => {
    if (demo) return toast(t.appOnly);
    if (!(await canLock())) return toast(t.lockNA);
    if (await unlock(t.unlock, t.cancel)) setSettings({ lock: on });
  };
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: inset.top + 14, paddingBottom: inset.bottom + 130, paddingHorizontal: 20, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      <T size={34} w={700} accessibilityRole="header">{t.settings}</T>
      <Group title={t.appearance}>
        <View style={{ padding: 12 }}>
          <Segments value={s.theme} onChange={(theme) => setSettings({ theme })} items={[{ id: 'auto', label: t.auto }, { id: 'light', label: t.light }, { id: 'dark', label: t.dark }]} />
        </View>
        <Row icon={Languages} title={t.language} last right={
          <View style={{ width: 170 }}><Segments value={s.lang} onChange={(l) => setSettings({ lang: l })} items={[{ id: 'ar', label: t.arabic }, { id: 'en', label: t.english }]} /></View>
        } />
      </Group>
      <Group title={t.reading2}>
        <Row icon={ScanText} title={t.autoOcr} sub={t.autoOcrSub} right={<Switch label={t.autoOcr} on={s.autoOcr} onChange={(autoOcr) => setSettings({ autoOcr })} />} />
        <Row icon={Sparkles} title={t.autoName} sub={t.autoNameSub} last right={<Switch label={t.autoName} on={s.autoName} onChange={(autoName) => setSettings({ autoName })} />} />
      </Group>
      <Group title={t.privacy} note={demo ? t.demoReset : t.local}>
        <Row icon={Fingerprint} title={t.lock} sub={t.lockSub} right={<Switch label={t.lock} on={s.lock} onChange={setLock} />} />
        <Row icon={HardDrive} title={t.storage} right={<T size={15} color={c.sub}>{sizeLabel(bytes, lang)}</T>} />
        <Row icon={Trash2} title={t.trash} sub={t.trashSub} last chevron right={trash ? <T size={15} color={c.sub}>{docsLabel(trash, lang)}</T> : undefined} onPress={() => nav.navigate('Trash')} />
      </Group>
      <View style={{ marginTop: 34, paddingHorizontal: 18, alignItems: row === 'row' ? 'flex-start' : 'flex-end' }}>
        <T size={12.5} color={c.sub}>{t.credit}</T>
        <Pressable accessibilityRole="link" hitSlop={8} onPress={() => Linking.openURL('https://www.linkedin.com/in/ibrahimadeldev')}><T size={16} w={600}>Ibrahim Adel Elkerdawy</T></Pressable>
        <T size={12.5} color={c.sub}>{t.role}</T>
      </View>
    </ScrollView>
  );
}
