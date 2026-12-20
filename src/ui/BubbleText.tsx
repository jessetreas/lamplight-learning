import React from 'react';
import Svg, { Defs, LinearGradient, Stop, Text as SvgText } from 'react-native-svg';
import { C, F } from './theme';

type Props = { text: string; size?: number; colors?: [string, string]; outline?: string; width?: number; font?: string };

// Bubble letters: a fat dark outline, a white inner rim, then a glossy two-tone fill.
export default function BubbleText({ text, size = 64, colors = [C.pink, C.lavender], outline = C.plum, width, font = F.bubble }: Props) {
  const w = width ?? Math.ceil(text.length * size * 0.6 + size * 0.6);
  const h = Math.ceil(size * 1.45);
  const y = size * 1.08, x = w / 2;
  const id = 'g' + text.replace(/\W/g, '') + size;
  const common = { x, y, fontSize: size, fontFamily: font, textAnchor: 'middle' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={w} height={h}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors[0]} />
          <Stop offset="1" stopColor={colors[1]} />
        </LinearGradient>
      </Defs>
      <SvgText {...common} y={y + size * 0.07} stroke={outline} strokeWidth={size * 0.24} fill={outline} opacity={0.35}>{text}</SvgText>
      <SvgText {...common} stroke={outline} strokeWidth={size * 0.22} fill={outline}>{text}</SvgText>
      <SvgText {...common} stroke={C.white} strokeWidth={size * 0.1} fill={C.white}>{text}</SvgText>
      <SvgText {...common} fill={`url(#${id})`}>{text}</SvgText>
      <SvgText {...common} y={y - size * 0.05} fill="#ffffff" opacity={0.28} fontSize={size * 0.98}>{text}</SvgText>
    </Svg>
  );
}
