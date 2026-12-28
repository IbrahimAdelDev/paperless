import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

let n = 0;
/** حافة الزجاج: لمعة فوق بتختفي في النص وترجع تحت، زي انعكاس الضوء على عدسة */
export default function GlassRim({ radius, colors }: { radius: number; colors: string[] }) {
  const [s, setS] = useState<{ w: number; h: number } | null>(null);
  const [id] = useState(() => `rim${n++}`);
  const r = s ? Math.min(radius, s.h / 2, s.w / 2) : 0;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(e) => setS({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {s && s.w > 2 && s.h > 2 ? (
        <Svg width={s.w} height={s.h}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0.35" y2="1">
              <Stop offset="0" stopColor={colors[0]} /><Stop offset="0.5" stopColor={colors[1]} /><Stop offset="1" stopColor={colors[2]} />
            </LinearGradient>
          </Defs>
          <Rect x={0.6} y={0.6} width={s.w - 1.2} height={s.h - 1.2} rx={r - 0.6} fill="none" stroke={`url(#${id})`} strokeWidth={1.2} />
        </Svg>
      ) : null}
    </View>
  );
}
