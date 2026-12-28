import { BlurTargetView, BlurView } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, useContext, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import GlassRim from './GlassRim';
import { useUI } from './theme';

const native = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
const Target = createContext<RefObject<ComponentRef<typeof View> | null> | null>(null);

/** المحتوى اللي الزجاج بيشوف من خلاله، وفوقه العناصر الزجاجية */
export function Stage({ children, over }: { children: ReactNode; over: ReactNode }) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  return (
    <Target.Provider value={ref}>
      <BlurTargetView ref={ref} style={{ flex: 1 }}>
        {/* زجاج جوه الطبقة نفسها مينفعش يعمل لها ضبابية: أندرويد بيدخل في رسم لا نهائي ويقفل التطبيق */}
        <Target.Provider value={null}>{children}</Target.Provider>
      </BlurTargetView>
      {over}
    </Target.Provider>
  );
}

type Props = { children?: ReactNode; radius: number; style?: StyleProp<ViewStyle>; tint?: string; touch?: boolean };
/** iOS 26+: Liquid Glass الحقيقي من النظام. غير كده: ضبابية حقيقية + لمعة + حافة عدسة */
export default function Glass({ children, radius, style, tint, touch }: Props) {
  const { c, dark } = useUI();
  const target = useContext(Target);
  if (native) {
    return <GlassView style={[{ borderRadius: radius }, style]} glassEffectStyle="regular" tintColor={tint} isInteractive={touch} colorScheme={dark ? 'dark' : 'light'}>{children}</GlassView>;
  }
  return (
    <View style={[{ borderRadius: radius, boxShadow: c.shade }, style]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
        <BlurView
          style={StyleSheet.absoluteFill} intensity={dark ? 46 : 40} tint={dark ? 'dark' : 'light'}
          blurTarget={target ?? undefined} blurMethod={target ? 'dimezisBlurViewSdk31Plus' : 'none'}
        />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: tint ?? c.glass, opacity: tint ? 0.9 : 1 }]} />
        <LinearGradient colors={c.sheen as [string, string]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '55%' }} />
      </View>
      <GlassRim radius={radius} colors={c.rim} />
      {children}
    </View>
  );
}
