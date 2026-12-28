import { Ellipsis, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaptureSheet, DocCard, DocMenu } from '../DocParts';
import { Stage } from '../Glass';
import { docsLabel } from '../i18n';
import { removeFolder, renameFolder, useDb } from '../store';
import { useUI } from '../theme';
import { ActionSheet, BackButton, ConfirmSheet, GlassButton, PromptSheet, T } from '../ui';
import { sorted, useGrid } from './Home';

export default function Folder({ route, navigation }: any) {
  const { id } = route.params as { id: string };
  const { docs, folders, settings } = useDb();
  const { t, c, row, lang } = useUI();
  const inset = useSafeAreaInsets();
  const { w } = useGrid();
  const [sheet, setSheet] = useState<'menu' | 'rename' | 'delete' | 'add' | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const folder = folders.find((f) => f.id === id);
  const list = sorted(docs.filter((d) => !d.deleted && (id === 'none' ? !d.folder : d.folder === id)), settings.sort);
  const close = (k: typeof sheet) => () => setSheet((s) => (s === k ? null : s));
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stage over={
        <View pointerEvents="box-none" style={{ position: 'absolute', top: inset.top + 8, left: 16, right: 16, flexDirection: row, gap: 10 }}>
          <BackButton onPress={navigation.goBack} />
          <View style={{ flex: 1 }} pointerEvents="none" />
          <GlassButton icon={Plus} label={t.scan} onPress={() => setSheet('add')} />
          {folder ? <GlassButton icon={Ellipsis} label={t.more} onPress={() => setSheet('menu')} /> : null}
        </View>
      }>
        <ScrollView contentContainerStyle={{ paddingTop: inset.top + 70, paddingBottom: inset.bottom + 40, paddingHorizontal: 20, width: '100%', maxWidth: 1100, alignSelf: 'center' }}>
          <T size={34} w={700} accessibilityRole="header">{folder?.name ?? t.noFolder}</T>
          <T color={c.sub} style={{ marginBottom: 22 }}>{list.length ? docsLabel(list.length, lang) : t.emptyFilter}</T>
          <View style={{ flexDirection: row, flexWrap: 'wrap', gap: 16, rowGap: 24 }}>
            {list.map((d) => <DocCard key={d.id} doc={d} width={w} onMenu={() => setMenu(d.id)} />)}
          </View>
        </ScrollView>
      </Stage>
      <DocMenu doc={docs.find((d) => d.id === menu)} open={!!menu} onClose={() => setMenu(null)} />
      <CaptureSheet open={sheet === 'add'} onClose={close('add')} to={{ folder: folder ? id : null }} />
      <ActionSheet open={sheet === 'menu'} onClose={close('menu')} title={folder?.name} actions={[
        { icon: Pencil, title: t.rename, run: () => setSheet('rename') },
        { icon: Trash2, title: t.delFolder, danger: true, run: () => setSheet('delete') },
      ]} />
      <PromptSheet open={sheet === 'rename'} onClose={close('rename')} title={t.folderName} value={folder?.name ?? ''} onSave={(n) => renameFolder(id, n)} />
      <ConfirmSheet open={sheet === 'delete'} onClose={close('delete')} title={t.delFolder} body={t.delFolderBody} action={t.del} onYes={() => { navigation.goBack(); removeFolder(id); }} />
    </View>
  );
}
