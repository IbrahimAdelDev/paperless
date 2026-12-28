import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { Fingerprint } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Appearance, AppState, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { isAway, unlock } from './lock';
import Ocr from './Ocr';
import DocScreen from './screens/Doc';
import Folder from './screens/Folder';
import Main from './screens/Main';
import PageScreen from './screens/Page';
import Trash from './screens/Trash';
import { boot, flush, getDb, useDb } from './store';
import { useUI } from './theme';
import { Button, T, ToastHost } from './ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
const Stack = createNativeStackNavigator();

function Lock() {
  const { lock } = useDb().settings;
  const { t, c } = useUI();
  const [locked, setLocked] = useState(lock);
  const left = useRef(0);
  const ask = async () => { if (await unlock(t.unlock, t.cancel)) setLocked(false); };
  useEffect(() => {
    if (lock && locked) ask();
    const s = AppState.addEventListener('change', (st) => {
      if (st === 'background') { flush(); left.current = isAway() ? 0 : Date.now(); }
      if (st === 'active' && getDb().settings.lock && left.current && Date.now() - left.current > 15000) setLocked(true);
      if (st === 'active') left.current = 0;
    });
    return () => s.remove();
  }, []);
  if (!lock || !locked) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 32 }]}>
      <Fingerprint size={56} color={c.accent} strokeWidth={1.5} />
      <T size={22} w={700} center>{t.locked}</T>
      <Button label={t.unlock} onPress={ask} />
    </View>
  );
}

function Shell() {
  const { c, dark, rtl } = useUI();
  const { theme } = useDb().settings;
  useEffect(() => {
    if (Platform.OS === 'web') { document.documentElement.style.background = c.bg; return; }
    Appearance.setColorScheme(theme === 'auto' ? 'unspecified' : theme);
    SystemUI.setBackgroundColorAsync(c.bg).catch(() => {});
  }, [theme, c.bg]);
  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <NavigationContainer theme={{ ...base, colors: { ...base.colors, background: c.bg } }}>
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: Platform.OS === 'android' ? (rtl ? 'slide_from_left' : 'ios_from_right') : 'default' }}>
          <Stack.Screen name="Main" component={Main} />
          <Stack.Screen name="Folder" component={Folder} />
          <Stack.Screen name="Doc" component={DocScreen} />
          <Stack.Screen name="Page" component={PageScreen} />
          <Stack.Screen name="Trash" component={Trash} />
        </Stack.Navigator>
      </NavigationContainer>
      <Ocr />
      <ToastHost />
      <Lock />
    </View>
  );
}

export default function App() {
  const [loaded, setLoaded] = useState(false);
  // الآيفون بيستخدم خط النظام (SF Arabic)، وأندرويد بياخد IBM Plex Sans Arabic عشان يفضل قريب منه
  const [fonts, fontError] = useFonts(Platform.OS === 'ios' ? {} : {
    Plex: require('@expo-google-fonts/ibm-plex-sans-arabic/400Regular/IBMPlexSansArabic_400Regular.ttf'),
    PlexMedium: require('@expo-google-fonts/ibm-plex-sans-arabic/500Medium/IBMPlexSansArabic_500Medium.ttf'),
    PlexSemi: require('@expo-google-fonts/ibm-plex-sans-arabic/600SemiBold/IBMPlexSansArabic_600SemiBold.ttf'),
    PlexBold: require('@expo-google-fonts/ibm-plex-sans-arabic/700Bold/IBMPlexSansArabic_700Bold.ttf'),
  });
  useEffect(() => { boot().finally(() => setLoaded(true)); }, []);
  const ok = loaded && (fonts || !!fontError);
  useEffect(() => { if (ok) SplashScreen.hideAsync().catch(() => {}); }, [ok]);
  if (!ok) return null;
  return <SafeAreaProvider><Shell /></SafeAreaProvider>;
}
