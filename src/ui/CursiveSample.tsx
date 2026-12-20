// A word written in one cursive style, on writing lines: shown when a grown-up picks the style.
import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { CursiveStyle, cursiveWord } from '../draw/cursive';

export function CursiveSample({ text, use, width, height }: { text: string; use: CursiveStyle; width: number; height: number }) {
  const w = cursiveWord(text, use);
  const pad = height * 0.08;
  // the lines run from y 0 (top) to 1.45 (below the base line); fit the word in the box
  const U = Math.min((height - pad * 2) / 1.5, (width - pad * 2) / Math.max(w.w, 0.1));
  const ox = pad - w.x * U + (width - pad * 2 - w.w * U) / 2, oy = pad + 0.02 * U;
  const d = w.strokes.map(st => 'M' + st.map(p => `${(ox + p.x * U).toFixed(1)} ${(oy + p.y * U).toFixed(1)}`).join(' L')).join(' ');
  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        {[0, 0.5, 1].map(y => <Line key={y} x1={0} x2={width} y1={oy + y * U} y2={oy + y * U} stroke={y === 0.5 ? '#c9bfe0' : '#a99cd0'} strokeWidth={1.5} strokeDasharray={y === 0.5 ? '8 8' : undefined} />)}
        <Path d={d} stroke="#2b2140" strokeWidth={Math.max(2.5, U * 0.05)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
