import React from 'react';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';

const OL = '#7a2e6e';
type P = { size?: number; color?: string };

export const Star = ({ size = 40, color = '#ffc93c' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z" fill={color} stroke={OL} strokeWidth={1.4} strokeLinejoin="round" /></Svg>
);
export const Gem = ({ size = 40, color = '#ff5fa2' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M6 3h12l4 6-10 13L2 9z" fill={color} stroke={OL} strokeWidth={1.4} strokeLinejoin="round" />
    <Path d="M2 9h20M9 3l-2 6 5 13 5-13-2-6" fill="none" stroke="#fff" strokeWidth={1} opacity={0.6} />
  </Svg>
);
export const Castle = ({ size = 40, color = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path fill={color} d="M3 21V9l2-2 2 2v2h2V6l3-3 3 3v5h2V9l2-2 2 2v12h-7v-4a2 2 0 0 0-4 0v4z" /></Svg>
);
export const Mic = ({ size = 80, color = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={9} y={2} width={6} height={12} rx={3} fill={color} />
    <Path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);
export const Speaker = ({ size = 52, color = '#a67cf0' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M4 9v6h4l5 4V5L8 9z" fill={color} />
    <Path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);
export const Arrow = ({ size = 52, color = '#a67cf0' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M9 5l7 7-7 7" fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const Undo = ({ size = 44, color = '#a67cf0' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"><Path d="M9 14 4 9l5-5" /><Path d="M4 9h11a5 5 0 0 1 0 10h-3" /></Svg>
);
export const Crown = ({ size = 64, color = '#ffc93c' }: P) => (
  <Svg width={size} height={size * 0.84} viewBox="0 0 24 20">
    <Path d="M3 17 2 5l5 4 5-7 5 7 5-4-1 12z" fill={color} stroke={OL} strokeWidth={1.2} strokeLinejoin="round" />
    <Circle cx={12} cy={12} r={2} fill="#ff5fa2" />
  </Svg>
);
export const Heart = ({ size = 64, color = '#ff5fa2' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill={color} stroke={OL} strokeWidth={1.3} strokeLinejoin="round" /></Svg>
);
export const Lock = ({ size = 34, color = '#fff' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Rect x={5} y={10} width={14} height={11} rx={3} fill={color} stroke={OL} strokeWidth={1.4} /><Path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke={OL} strokeWidth={2} /></Svg>
);
export const Book = ({ size = 86 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z" fill="#fff" stroke={OL} strokeWidth={1.2} /><Path d="M12 6v14" stroke={OL} strokeWidth={1.2} /><Path d="M8.5 9.5c-.8-.9-2.4-.4-2.4.9 0 1.3 2.4 2.6 2.4 2.6s2.4-1.3 2.4-2.6c0-1.3-1.6-1.8-2.4-.9z" fill="#ff5fa2" /></Svg>
);
export const Blocks = ({ size = 86 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Rect x={2} y={8} width={7} height={8} rx={2} fill="#fff" stroke={OL} strokeWidth={1.1} />
    <Rect x={9} y={8} width={13} height={8} rx={2} fill="#ffc93c" stroke={OL} strokeWidth={1.1} />
    <Path d="M4 13.5l1.2-3h.6l1.2 3M11 13.5V10.5l3 3v-3M16 10.5h2.2c1 0 1 3 0 3H16z" stroke={OL} strokeWidth={0.9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
export const Pencil = ({ size = 86 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M4 20l2-6L16 4l4 4L10 18z" fill="#ffc93c" stroke={OL} strokeWidth={1.2} strokeLinejoin="round" /><Path d="M16 4l4 4" stroke="#ff5fa2" strokeWidth={2.4} /></Svg>
);
export const Chest = ({ size = 86 }: P) => (
  <Svg width={size} height={size * 0.92} viewBox="0 0 26 24"><Rect x={3} y={9} width={20} height={12} rx={2} fill="#e08a3c" stroke={OL} strokeWidth={1.2} /><Path d="M3 9q10-9 20 0" fill="#f2a65a" stroke={OL} strokeWidth={1.2} /><Rect x={11} y={11} width={4} height={5} rx={1} fill="#ffc93c" stroke={OL} /></Svg>
);
export const House = ({ size = 160, color = '#ff8cc4' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M3 11 12 3l9 8v10H3z" fill={color} stroke={OL} strokeWidth={0.9} strokeLinejoin="round" /><Path d="M2 11.5 12 2.5l10 9" fill="none" stroke={OL} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" /></Svg>
);
export const Thing = ({ kind, size }: { kind: number; size: number }) => {
  const k = kind % 4;
  if (k === 0) return <Crown size={size} />;
  if (k === 1) return <Heart size={size} />;
  if (k === 2) return <Star size={size} color="#ffd75e" />;
  return <Gem size={size} color="#a67cf0" />;
};
export const Dot = ({ size = 40, filled }: { size?: number; filled: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24"><Circle cx={12} cy={12} r={9} fill={filled ? '#ff5fa2' : '#fff'} stroke={OL} strokeWidth={1.6} strokeDasharray={filled ? undefined : '3 2'} /></Svg>
);
export { G };
