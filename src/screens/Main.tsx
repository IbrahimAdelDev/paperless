import { Files, Folder, ScanLine, Search as SearchIcon, Settings as Gear } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CaptureSheet, useCapture } from '../DocParts';
import { demo } from '../files';
import Glass, { Stage } from '../Glass';
import { useUI } from '../theme';
import { Press, T, tap } from '../ui';
import Folders from './Folders';
import Home from './Home';
import Search from './Search';
import Settings from './Settings';

const TABS = [['docs', Files, Home], ['folders', Folder, Folders], ['search', SearchIcon, Search], ['settings', Gear, Settings]] as const;

export default function Main() {
  const { t, c, row, rtl } = useUI();
  const inset = useSafeAreaInsets();
  const go = useCapture();
  const [tab, setTab] = useState(0);
  const [w, setW] = useState(0);
  const [sheet, setSheet] = useState(false);
  const at = rtl ? TABS.length - 1 - tab : tab;
  const x = useRef(new Animated.Value(at)).current;
  const stretch = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    // العدسة بتتمط وهي بتتحرك وترجع، زي نقطة سائل
    Animated.parallel([
      Animated.spring(x, { toValue: at, useNativeDriver: false, speed: 13, bounciness: 7 }),
      Animated.sequence([Animated.timing(stretch, { toValue: 1, duration: 110, useNativeDriver: false }), Animated.spring(stretch, { toValue: 0, useNativeDriver: false, speed: 10, bounciness: 12 })]),
    ]).start();
  }, [at]);
  const Screen = TABS[tab][2];
  const cell = w / TABS.length;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Stage over={
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(inset.bottom, 14) + 4, alignItems: 'center' }}>
          <View pointerEvents="box-none" style={{ flexDirection: row, gap: 10, width: '100%', maxWidth: 480 }}>
            <Glass radius={33} style={{ flex: 1, height: 66, padding: 5 }}>
              <View accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flex: 1, flexDirection: row }}>
                {w ? <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: cell, borderRadius: 28, backgroundColor: c.lens, left: Animated.multiply(x, cell), transform: [{ scaleX: stretch.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }, { scaleY: stretch.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] }) }] }} /> : null}
                {TABS.map(([k, Icon], i) => (
                  <Pressable key={k} accessibilityRole="tab" accessibilityLabel={t[k]} accessibilityState={{ selected: i === tab }} onPress={() => { tap(); setTab(i); }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={22} color={i === tab ? c.accent : c.ink} strokeWidth={i === tab ? 2.3 : 1.9} />
                    <T size={11.5} w={i === tab ? 600 : 500} color={i === tab ? c.accent : c.ink} center numberOfLines={1} maxFontSizeMultiplier={1.1}>{t[k]}</T>
                  </Pressable>
                ))}
              </View>
            </Glass>
            <Press accessibilityLabel={t.scan} scale={0.9} onPress={() => (demo ? setSheet(true) : go('scan'))} onLongPress={() => setSheet(true)}>
              <Glass radius={33} tint={c.solid} touch style={{ width: 66, height: 66, alignItems: 'center', justifyContent: 'center' }}><View><ScanLine size={29} color="#fff" strokeWidth={2.2} /></View></Glass>
            </Press>
          </View>
        </View>
      }>
        <Screen />
      </Stage>
      <CaptureSheet open={sheet} onClose={() => setSheet(false)} />
    </View>
  );
}
