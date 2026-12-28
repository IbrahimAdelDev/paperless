import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import type { LucideIcon } from 'lucide-react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Glass from './Glass';
import { font, useUI, type Weight } from './theme';

export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

export function T({ size = 16, w = 400, color, style, center, ...p }: TextProps & { size?: number; w?: Weight; color?: string; center?: boolean }) {
  const { c, align, rtl } = useUI();
  return (
    <Text
      maxFontSizeMultiplier={1.4} {...p}
      style={[{ color: color ?? c.ink, fontSize: size, lineHeight: Math.round(size * (size > 26 ? 1.3 : 1.5)), textAlign: center ? 'center' : align, writingDirection: rtl ? 'rtl' : 'ltr' }, font(w), style as TextStyle]}
    />
  );
}

/** ضغطة بتصغّر العنصر بنعومة زي أزرار iOS */
export function Press({ children, style, scale = 0.96, onPress, ...p }: Omit<PressableProps, 'style' | 'children'> & { children: ReactNode; style?: StyleProp<ViewStyle>; scale?: number }) {
  const v = useRef(new Animated.Value(1)).current;
  const to = (x: number) => Animated.spring(v, { toValue: x, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: x === 1 ? 9 : 0 }).start();
  return (
    <Pressable accessibilityRole="button" {...p} onPressIn={() => to(scale)} onPressOut={() => to(1)} onPress={(e) => { tap(); onPress?.(e); }} style={style}>
      <Animated.View style={{ transform: [{ scale: v }], opacity: p.disabled ? 0.35 : 1 }}>{children}</Animated.View>
    </Pressable>
  );
}

export function GlassButton({ icon: Icon, label, onPress, size = 46, tint, active, disabled }: { icon: LucideIcon; label: string; onPress: () => void; size?: number; tint?: string; active?: boolean; disabled?: boolean }) {
  const { c } = useUI();
  return (
    <Press accessibilityLabel={label} onPress={onPress} disabled={disabled} scale={0.9}>
      <Glass radius={size / 2} tint={tint} touch style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <View><Icon size={size * 0.46} strokeWidth={2} color={tint ? '#fff' : active ? c.accent : c.ink} /></View>
      </Glass>
    </Press>
  );
}
export function BackButton({ onPress }: { onPress: () => void }) {
  const { t, rtl } = useUI();
  return <GlassButton icon={rtl ? ChevronRight : ChevronLeft} label={t.back} onPress={onPress} />;
}

export function Button({ label, icon: Icon, onPress, plain, danger }: { label: string; icon?: LucideIcon; onPress: () => void; plain?: boolean; danger?: boolean }) {
  const { c, row } = useUI();
  const fg = plain ? (danger ? c.danger : c.ink) : '#fff';
  return (
    <Press onPress={onPress} accessibilityLabel={label}>
      <View style={{ minHeight: 52, borderRadius: 26, paddingHorizontal: 24, flexDirection: row, gap: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: plain ? c.fill : danger ? c.danger : c.solid }}>
        {Icon ? <Icon size={20} color={fg} strokeWidth={2.1} /> : null}
        <T w={600} size={17} color={fg} center>{label}</T>
      </View>
    </Press>
  );
}

export function Group({ title, children, note }: { title?: string; children: ReactNode; note?: string }) {
  const { c } = useUI();
  return (
    <View style={{ marginTop: 24 }}>
      {title ? <T size={14} w={600} color={c.sub} style={{ marginHorizontal: 18, marginBottom: 7 }}>{title}</T> : null}
      <View style={{ backgroundColor: c.card, borderRadius: 26, overflow: 'hidden' }}>{children}</View>
      {note ? <T size={13} color={c.sub} style={{ marginHorizontal: 18, marginTop: 8 }}>{note}</T> : null}
    </View>
  );
}
export function Row({ icon: Icon, iconColor, title, sub, right, onPress, danger, last, chevron }: {
  icon?: LucideIcon; iconColor?: string; title: string; sub?: string; right?: ReactNode; onPress?: () => void; danger?: boolean; last?: boolean; chevron?: boolean;
}) {
  const { c, row, rtl, start } = useUI();
  const Chev = rtl ? ChevronLeft : ChevronRight;
  const col = danger ? c.danger : iconColor ?? c.ink;
  const body = (
    <>
      <View style={{ flexDirection: row, alignItems: 'center', minHeight: 56, paddingHorizontal: 18, paddingVertical: 9, gap: 14 }}>
        {Icon ? <Icon size={21} color={col} strokeWidth={1.9} /> : null}
        <View style={{ flex: 1 }}>
          <T size={16} w={500} color={danger ? c.danger : c.ink}>{title}</T>
          {sub ? <T size={13} color={c.sub} style={{ marginTop: -1 }}>{sub}</T> : null}
        </View>
        {right}
        {chevron ? <Chev size={18} color={c.faint} /> : null}
      </View>
      {last ? null : <View style={{ position: 'absolute', bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: c.line, left: 18, right: 18, [start]: Icon ? 53 : 18 }} />}
    </>
  );
  if (!onPress) return <View>{body}</View>;
  return <Pressable accessibilityRole="button" onPress={() => { tap(); onPress(); }} style={({ pressed }) => ({ backgroundColor: pressed ? c.fill : 'transparent' })}>{body}</Pressable>;
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const { c, rtl } = useUI();
  const v = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => { Animated.spring(v, { toValue: on ? 1 : 0, useNativeDriver: false, speed: 18, bounciness: 6 }).start(); }, [on]);
  const x = v.interpolate({ inputRange: [0, 1], outputRange: rtl ? [23, 3] : [3, 23] });
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={label} hitSlop={10} onPress={() => { tap(); onChange(!on); }}>
      <Animated.View style={{ width: 62, height: 30, borderRadius: 15, backgroundColor: v.interpolate({ inputRange: [0, 1], outputRange: [c.lens, c.solid] }) }}>
        <Animated.View style={{ position: 'absolute', top: 3, left: x, width: 36, height: 24, borderRadius: 12, backgroundColor: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.22)' }} />
      </Animated.View>
    </Pressable>
  );
}

export function Segments<K extends string>({ items, value, onChange, glass }: { items: { id: K; label: string }[]; value: K; onChange: (k: K) => void; glass?: boolean }) {
  const { c, row, rtl, dark } = useUI();
  const [w, setW] = useState(0);
  const i = Math.max(0, items.findIndex((x) => x.id === value));
  const at = rtl ? items.length - 1 - i : i;
  const x = useRef(new Animated.Value(at)).current;
  useEffect(() => { Animated.spring(x, { toValue: at, useNativeDriver: false, speed: 16, bounciness: 5 }).start(); }, [at]);
  const cell = w / items.length;
  const inner = (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: row, height: 36 }}>
      {w ? <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, width: cell, borderRadius: 18, left: Animated.multiply(x, cell), backgroundColor: dark ? 'rgba(255,255,255,0.2)' : '#fff', boxShadow: '0 1px 5px rgba(10,14,30,0.16)' }} /> : null}
      {items.map((s) => (
        <Pressable key={s.id} accessibilityRole="tab" accessibilityState={{ selected: s.id === value }} onPress={() => { tap(); onChange(s.id); }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <T size={14.5} w={s.id === value ? 600 : 500} color={s.id === value ? c.ink : c.sub} center numberOfLines={1}>{s.label}</T>
        </Pressable>
      ))}
    </View>
  );
  if (glass) return <Glass radius={23} style={{ padding: 5 }}>{inner}</Glass>;
  return <View style={{ backgroundColor: c.fill, borderRadius: 21, padding: 3 }}>{inner}</View>;
}

/** ورقة سفلية عائمة بأسلوب iOS */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const { c } = useUI();
  const inset = useSafeAreaInsets();
  const [shown, setShown] = useState(open);
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (open) setShown(true);
    Animated.timing(v, { toValue: open ? 1 : 0, duration: open ? 340 : 200, easing: open ? Easing.bezier(0.2, 0.9, 0.25, 1) : Easing.in(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start(({ finished }) => { if (finished && !open) setShown(false); });
  }, [open]);
  if (!shown) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.dim, opacity: v }]}>
        <Pressable accessibilityLabel="close" style={{ flex: 1 }} onPress={onClose} />
      </Animated.View>
      <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', padding: 8, paddingBottom: Math.max(8, inset.bottom), opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [360, 0] }) }] }}>
          <View style={{ backgroundColor: c.raised, borderRadius: 36, paddingTop: 10, paddingBottom: 12, overflow: 'hidden', boxShadow: c.shade }}>
            <View style={{ alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: c.lens, marginBottom: 8 }} />
            {title ? <T size={19} w={700} center numberOfLines={1} style={{ marginHorizontal: 24, marginBottom: 6, marginTop: 4 }}>{title}</T> : null}
            {children}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export type Action = { icon: LucideIcon; title: string; sub?: string; danger?: boolean; iconColor?: string; run: () => void };
export function ActionSheet({ open, onClose, title, actions }: { open: boolean; onClose: () => void; title?: string; actions: Action[] }) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {actions.map((a, i) => (
        // نستنى الورقة تقفل الأول، لأن iOS مبيفتحش نافذة فوق نافذة
        <Row key={a.title} {...a} last={i === actions.length - 1} onPress={() => { onClose(); setTimeout(a.run, 280); }} />
      ))}
    </Sheet>
  );
}
export function PromptSheet({ open, onClose, title, value, onSave }: { open: boolean; onClose: () => void; title: string; value: string; onSave: (s: string) => void }) {
  const { c, align, t, row } = useUI();
  const [s, setS] = useState(value);
  useEffect(() => { if (open) setS(value); }, [open]);
  const save = () => { if (s.trim()) { onSave(s.trim()); onClose(); } };
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <View style={{ paddingHorizontal: 18, paddingTop: 8, paddingBottom: 6, gap: 14 }}>
        <TextInput autoFocus value={s} onChangeText={setS} onSubmitEditing={save} returnKeyType="done" selectTextOnFocus accessibilityLabel={title} placeholder={title} placeholderTextColor={c.faint}
          style={[{ height: 54, borderRadius: 20, backgroundColor: c.fill, paddingHorizontal: 18, fontSize: 17, color: c.ink, textAlign: align }, font(500)]} />
        <View style={{ flexDirection: row, gap: 10 }}>
          <View style={{ flex: 1 }}><Button plain label={t.cancel} onPress={onClose} /></View>
          <View style={{ flex: 1 }}><Button label={t.save} onPress={save} /></View>
        </View>
      </View>
    </Sheet>
  );
}
export function ConfirmSheet({ open, onClose, title, body, action, onYes }: { open: boolean; onClose: () => void; title: string; body?: string; action: string; onYes: () => void }) {
  const { c, t, row } = useUI();
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <View style={{ paddingHorizontal: 18, paddingBottom: 6 }}>
        {body ? <T center color={c.sub} style={{ marginBottom: 8 }}>{body}</T> : null}
        <View style={{ flexDirection: row, gap: 10, marginTop: 10 }}>
          <View style={{ flex: 1 }}><Button plain label={t.cancel} onPress={onClose} /></View>
          <View style={{ flex: 1 }}><Button danger label={action} onPress={() => { onClose(); setTimeout(onYes, 280); }} /></View>
        </View>
      </View>
    </Sheet>
  );
}

type ToastMsg = { text: string; action?: string; run?: () => void };
let showToast: (m: ToastMsg) => void = () => {};
export const toast = (text: string, action?: string, run?: () => void) => showToast({ text, action, run });
export async function copyText(s: string, msg: string) { await Clipboard.setStringAsync(s).catch(() => {}); toast(msg); }
export function ToastHost() {
  const { c, row } = useUI();
  const inset = useSafeAreaInsets();
  const [m, setM] = useState<ToastMsg | null>(null);
  const v = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hide = () => Animated.timing(v, { toValue: 0, duration: 200, useNativeDriver: Platform.OS !== 'web' }).start(() => setM(null));
  useEffect(() => {
    showToast = (x) => {
      clearTimeout(timer.current);
      v.stopAnimation();
      setM(x);
      Animated.spring(v, { toValue: 1, useNativeDriver: Platform.OS !== 'web', speed: 14, bounciness: 7 }).start();
      timer.current = setTimeout(hide, x.action ? 4500 : 2000);
    };
    return () => { showToast = () => {}; };
  }, []);
  if (!m) return null;
  return (
    <Animated.View pointerEvents="box-none" style={{ position: 'absolute', top: inset.top + 8, left: 20, right: 20, alignItems: 'center', opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] }) }] }}>
      <View accessibilityLiveRegion="polite" style={{ flexDirection: row, alignItems: 'center', gap: 16, backgroundColor: c.ink, borderRadius: 24, paddingHorizontal: 20, minHeight: 46 }}>
        <T size={15} w={500} color={c.bg}>{m.text}</T>
        {m.action ? <Pressable hitSlop={12} accessibilityRole="button" onPress={() => { m.run?.(); hide(); }}><T size={15} w={700} color={c.bg} style={{ textDecorationLine: 'underline' }}>{m.action}</T></Pressable> : null}
      </View>
    </Animated.View>
  );
}
