import { Platform, useColorScheme, type TextStyle, type ViewStyle } from 'react-native';
import { strings, type Lang, type Strings } from './i18n';
import { useDb } from './store';

const light = {
  bg: '#F1F2F6', card: '#FFFFFF', raised: '#FFFFFF', ink: '#0D1017', sub: '#646B7C', faint: '#A3A9B7', line: 'rgba(13,16,23,0.09)', fill: 'rgba(13,16,23,0.055)',
  accent: '#2A46E6', solid: '#2A46E6', marker: '#FFDB3A', danger: '#D42A3A',
  glass: 'rgba(255,255,255,0.58)', lens: 'rgba(13,16,23,0.075)', rim: ['rgba(255,255,255,1)', 'rgba(255,255,255,0.25)', 'rgba(255,255,255,0.8)'], sheen: ['rgba(255,255,255,0.55)', 'rgba(255,255,255,0)'],
  paperEdge: 'rgba(13,16,23,0.08)', shade: '0 8px 28px rgba(20,26,50,0.16), 0 1px 3px rgba(20,26,50,0.10)', lift: '0 1px 2px rgba(20,26,50,0.08), 0 6px 18px rgba(20,26,50,0.08)', dim: 'rgba(10,12,20,0.32)',
};
const dark: typeof light = {
  bg: '#000000', card: '#15171C', raised: '#1D2027', ink: '#F4F5F8', sub: '#9BA2B2', faint: '#646B7B', line: 'rgba(255,255,255,0.10)', fill: 'rgba(255,255,255,0.09)',
  accent: '#93A3FF', solid: '#4259F5', marker: '#FFDB3A', danger: '#FF6B76',
  glass: 'rgba(24,27,34,0.85)', lens: 'rgba(255,255,255,0.14)', rim: ['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.05)', 'rgba(255,255,255,0.22)'], sheen: ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0)'],
  paperEdge: 'rgba(255,255,255,0.10)', shade: '0 10px 30px rgba(0,0,0,0.6)', lift: '0 0 0 rgba(0,0,0,0)', dim: 'rgba(0,0,0,0.6)',
};
export type Colors = typeof light;
/** ألوان المجلدات */
export const HUES = ['#2A46E6', '#E0542F', '#0F8A6D', '#B4801F', '#8A3FC4'];

const ios = Platform.OS === 'ios';
export type Weight = 400 | 500 | 600 | 700;
const FAMILY = { 400: 'Plex', 500: 'PlexMedium', 600: 'PlexSemi', 700: 'PlexBold' };
export const font = (w: Weight): TextStyle => (ios ? { fontWeight: String(w) as TextStyle['fontWeight'] } : { fontFamily: FAMILY[w] });

export type UI = {
  c: Colors; dark: boolean; t: Strings; lang: Lang; rtl: boolean;
  row: ViewStyle['flexDirection']; align: 'right' | 'left'; start: 'right' | 'left'; end: 'right' | 'left';
};
/** الاتجاه بنتحكم فيه بنفسنا (مش من نظام الجهاز) عشان تغيير اللغة يشتغل فورًا من غير إعادة تشغيل */
export function useUI(): UI {
  const { theme, lang } = useDb().settings;
  const sys = useColorScheme();
  const isDark = theme === 'auto' ? sys === 'dark' : theme === 'dark';
  const rtl = lang === 'ar';
  return {
    c: isDark ? dark : light, dark: isDark, t: strings[lang], lang, rtl,
    row: rtl ? 'row-reverse' : 'row', align: rtl ? 'right' : 'left', start: rtl ? 'right' : 'left', end: rtl ? 'left' : 'right',
  };
}
