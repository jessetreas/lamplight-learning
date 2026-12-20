import React from 'react';
import Svg, { Path, Circle, Ellipse, Rect, Defs, LinearGradient, Stop, G } from 'react-native-svg';

export type PrincessLook = { dress: string; dress2: string; hair: string; skin: string; hairHi?: string };
export const PRINCESSES: Record<string, PrincessLook & { name: string; unlock: number }> = {
  rosie: { name: 'Rosie', unlock: 0, dress: '#ff6fb0', dress2: '#ffc6e1', hair: '#8a4b2e', skin: '#ffd9c2' },
  luna: { name: 'Luna', unlock: 5, dress: '#9b7cf2', dress2: '#dccbff', hair: '#f5c451', skin: '#ffe3d1', hairHi: 'rgba(255,255,255,0.4)' },
  coral: { name: 'Coral', unlock: 10, dress: '#ff9466', dress2: '#ffd2b8', hair: '#2e1f2b', skin: '#c98d68' },
  mira: { name: 'Mira', unlock: 15, dress: '#3fbfa0', dress2: '#bff0e0', hair: '#c0502e', skin: '#ffe0cc' },
  stella: { name: 'Stella', unlock: 20, dress: '#5aa8ff', dress2: '#cfe6ff', hair: '#5a3a2a', skin: '#a8714f' },
};

type Pose = 'wave' | 'cheer' | 'stand';
const OL = '#7a2e6e';

export default function Princess({ look, pose = 'stand', width = 200 }: { look: PrincessLook; pose?: Pose; width?: number }) {
  const { dress: d, dress2: d2, hair, skin } = look;
  const hairHi = look.hairHi ?? 'rgba(255,255,255,0.22)';
  const gid = 'sk' + d.slice(1) + pose;
  const arm = (dd: string) => <Path d={dd} stroke={skin} strokeWidth={11} fill="none" strokeLinecap="round" />;
  return (
    <Svg width={width} height={width * 1.5} viewBox="0 0 200 300">
      <Defs>
        <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={d2} />
          <Stop offset="1" stopColor={d} />
        </LinearGradient>
      </Defs>
      <Path d="M52 92 Q46 160 62 196 Q78 212 100 206 Q122 212 138 196 Q154 160 148 92 Q140 40 100 40 Q60 40 52 92Z" fill={hair} />
      <Path d="M84 186 Q60 220 36 284 Q100 302 164 284 Q140 220 116 186Z" fill={`url(#${gid})`} stroke={OL} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M38 280 q11 12 21 0 q11 12 21 0 q11 12 21 0 q11 12 21 0 q11 12 21 0 q11 12 21 0 q11 12 18 0" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
      <Path d="M70 230 Q100 245 130 230" fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} strokeLinecap="round" />
      <G fill="#fff">
        {[[64, 256], [100, 262], [136, 254], [82, 224], [118, 222]].map(([x, y], i) => (
          <Path key={i} d={`M${x} ${y - 6}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z`} />
        ))}
      </G>
      <Ellipse cx={86} cy={292} rx={10} ry={5} fill="#ffd166" stroke={OL} strokeWidth={2} />
      <Ellipse cx={114} cy={292} rx={10} ry={5} fill="#ffd166" stroke={OL} strokeWidth={2} />
      {pose === 'wave' && <>{arm('M78 158 Q60 175 62 202')}{arm('M122 158 Q146 140 150 110')}<Circle cx={62} cy={204} r={8} fill={skin} /><Circle cx={150} cy={106} r={9} fill={skin} /></>}
      {pose === 'cheer' && <>{arm('M78 158 Q56 135 52 104')}{arm('M122 158 Q144 135 148 104')}<Circle cx={52} cy={100} r={9} fill={skin} /><Circle cx={148} cy={100} r={9} fill={skin} /></>}
      {pose === 'stand' && <>{arm('M78 158 Q62 178 70 200')}{arm('M122 158 Q138 178 130 200')}<Circle cx={72} cy={202} r={8} fill={skin} /><Circle cx={128} cy={202} r={8} fill={skin} /></>}
      <Path d="M80 150 Q100 144 120 150 L116 190 Q100 196 84 190Z" fill={d} stroke={OL} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M90 160 Q100 168 110 160" fill="none" stroke="#fff" strokeWidth={3} opacity={0.7} strokeLinecap="round" />
      <Circle cx={77} cy={156} r={11} fill={d2} stroke={OL} strokeWidth={3} />
      <Circle cx={123} cy={156} r={11} fill={d2} stroke={OL} strokeWidth={3} />
      <Rect x={94} y={132} width={12} height={16} rx={5} fill={skin} />
      <Ellipse cx={100} cy={98} rx={44} ry={45} fill={skin} stroke={OL} strokeWidth={3} />
      <Path d="M56 96 Q58 54 100 52 Q142 54 144 96 Q132 74 116 70 Q112 84 96 78 Q86 88 70 80 Q62 86 56 96Z" fill={hair} stroke={OL} strokeWidth={3} strokeLinejoin="round" />
      <Path d="M74 66 Q96 56 124 64" fill="none" stroke={hairHi} strokeWidth={5} strokeLinecap="round" />
      <Ellipse cx={83} cy={104} rx={9} ry={11} fill="#fff" />
      <Ellipse cx={117} cy={104} rx={9} ry={11} fill="#fff" />
      <Ellipse cx={84} cy={106} rx={7} ry={9} fill="#4a2147" />
      <Ellipse cx={116} cy={106} rx={7} ry={9} fill="#4a2147" />
      <Circle cx={86.5} cy={102} r={3} fill="#fff" />
      <Circle cx={118.5} cy={102} r={3} fill="#fff" />
      <Circle cx={82} cy={110} r={1.4} fill="#fff" />
      <Circle cx={114} cy={110} r={1.4} fill="#fff" />
      <Path d="M73 96 l-4 -3 M75 93 l-3 -4 M127 96 l4 -3 M125 93 l3 -4" stroke="#4a2147" strokeWidth={2.2} strokeLinecap="round" />
      <Ellipse cx={70} cy={120} rx={8} ry={5} fill="#ff8fb1" opacity={0.55} />
      <Ellipse cx={130} cy={120} rx={8} ry={5} fill="#ff8fb1" opacity={0.55} />
      <Path d="M91 121 Q100 131 109 121" fill="#e2557f" stroke={OL} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M74 62 L72 36 L86 48 L100 28 L114 48 L128 36 L126 62 Q100 54 74 62Z" fill="#ffc93c" stroke={OL} strokeWidth={3} strokeLinejoin="round" />
      <Circle cx={100} cy={46} r={5} fill="#ff5fa2" stroke={OL} strokeWidth={1.5} />
      <Circle cx={84} cy={54} r={3.4} fill="#5ab8ff" />
      <Circle cx={116} cy={54} r={3.4} fill="#3fcf9a" />
      <Circle cx={72} cy={35} r={3.5} fill="#fff6c9" stroke={OL} strokeWidth={1.5} />
      <Circle cx={100} cy={27} r={3.5} fill="#fff6c9" stroke={OL} strokeWidth={1.5} />
      <Circle cx={128} cy={35} r={3.5} fill="#fff6c9" stroke={OL} strokeWidth={1.5} />
    </Svg>
  );
}
