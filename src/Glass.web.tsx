import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import GlassRim from './GlassRim';
import { useUI } from './theme';

export function Stage({ children, over }: { children: ReactNode; over: ReactNode }) {
  return <><View style={{ flex: 1 }}>{children}</View>{over}</>;
}
type Props = { children?: ReactNode; radius: number; style?: StyleProp<ViewStyle>; tint?: string; touch?: boolean };
export default function Glass({ children, radius, style, tint }: Props) {
  const { c } = useUI();
  return (
    <View style={[{ borderRadius: radius, boxShadow: c.shade }, style]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden', backgroundColor: tint ?? c.glass, backdropFilter: 'blur(16px) saturate(1.7)' } as ViewStyle]}>
        <LinearGradient colors={c.sheen as [string, string]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '55%' }} />
      </View>
      <GlassRim radius={radius} colors={c.rim} />
      {children}
    </View>
  );
}
