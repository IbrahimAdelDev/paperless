import { useMemo, useRef, type ReactNode } from 'react';
import { Animated, PanResponder, View, type GestureResponderEvent } from 'react-native';

const gap = (e: GestureResponderEvent) => {
  const [a, b] = e.nativeEvent.touches;
  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
};
/** تكبير بإصبعين، تحريك بإصبع، وضغطتين للتكبير السريع */
export default function Zoom({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const s = useRef(new Animated.Value(1)).current;
  const p = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const now = useRef({ s: 1, x: 0, y: 0, s0: 1, x0: 0, y0: 0, d0: 0, last: 0 }).current;
  const pan = useMemo(() => {
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    const put = (k: number, x: number, y: number, spring?: boolean) => {
      now.s = k; now.x = clamp(x, (width * (k - 1)) / 2); now.y = clamp(y, (height * (k - 1)) / 2);
      if (spring) Animated.parallel([Animated.spring(s, { toValue: now.s, useNativeDriver: false, bounciness: 3 }), Animated.spring(p, { toValue: { x: now.x, y: now.y }, useNativeDriver: false, bounciness: 3 })]).start();
      else { s.setValue(now.s); p.setValue({ x: now.x, y: now.y }); }
    };
    return PanResponder.create({
      onStartShouldSetPanResponderCapture: (e) => {
        const t = Date.now();
        const twice = e.nativeEvent.touches.length === 1 && t - now.last < 260;
        now.last = twice ? 0 : t;
        if (twice) put(now.s > 1.2 ? 1 : 2.4, 0, 0, true);
        return twice || e.nativeEvent.touches.length === 2;
      },
      onMoveShouldSetPanResponderCapture: (e, g) => e.nativeEvent.touches.length === 2 || (now.s > 1.02 && Math.abs(g.dx) + Math.abs(g.dy) > 6),
      onPanResponderGrant: () => { now.d0 = 0; now.x0 = now.x; now.y0 = now.y; },
      onPanResponderMove: (e, g) => {
        if (e.nativeEvent.touches.length === 2) {
          const d = gap(e);
          if (!now.d0) { now.d0 = d; now.s0 = now.s; }
          put(Math.max(1, Math.min(5, (now.s0 * d) / now.d0)), now.x0 + g.dx, now.y0 + g.dy);
        } else if (!now.d0) put(now.s, now.x0 + g.dx, now.y0 + g.dy);
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: () => { if (now.s < 1.05) put(1, 0, 0, true); },
    });
  }, [width, height]);
  return (
    <View {...pan.panHandlers} style={{ width, height }}>
      <Animated.View style={{ width, height, transform: [{ translateX: p.x }, { translateY: p.y }, { scale: s }] }}>{children}</Animated.View>
    </View>
  );
}
