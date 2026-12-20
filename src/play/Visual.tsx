// Pictures that go with a question: counters, ten frames, base-ten blocks, clocks, coins,
// fractions, arrays, number lines, bar graphs, shapes, column problems and Bible verses.
import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import type { Visual } from '../core/types';
import { F } from '../ui/theme';
import { useScale } from '../ui/Kit';
import { useWorld } from '../ui/worldArt';

const COIN: Record<string, { r: number; fill: string; edge: string; label: string; value: string }> = {
  p: { r: 19, fill: '#d08a4f', edge: '#9c5d2c', label: '1¢', value: 'penny' },
  n: { r: 21, fill: '#cfd4da', edge: '#8e969f', label: '5¢', value: 'nickel' },
  d: { r: 17, fill: '#dfe3e8', edge: '#9aa1aa', label: '10¢', value: 'dime' },
  q: { r: 24, fill: '#d6dbe0', edge: '#8a929b', label: '25¢', value: 'quarter' },
  h: { r: 29, fill: '#e2e6ea', edge: '#8a929b', label: '50¢', value: 'half dollar' },
};

export function VisualView({ v, max = 1 }: { v: Visual; max?: number }) {
  const s = useScale() * max;
  const { p } = useWorld();
  const ink = p.ink;
  switch (v.v) {
    case 'emoji':
      return <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 * s, maxWidth: 760 * s }}>
        {v.items.map((e, i) => <Text key={i} style={{ fontSize: (v.size ?? 64) * s }}>{e}</Text>)}
      </View>;
    case 'count': {
      const per = v.n > 10 ? 10 : 5, sz = v.n > 12 ? 44 : 58;
      const rows = Array.from({ length: Math.ceil(v.n / per) }, (_, r) => Array.from({ length: Math.min(per, v.n - r * per) }));
      return <View style={{ gap: 4 * s, alignItems: 'center' }}>{rows.map((r, i) => <View key={i} style={{ flexDirection: 'row', gap: 6 * s }}>{r.map((_, j) => <Text key={j} style={{ fontSize: sz * s }}>{v.e}</Text>)}</View>)}</View>;
    }
    case 'tally': {
      // groups of five: four upright marks with a slash across, then the leftover marks
      const h = 86 * s, gap = 16 * s, groups = Math.floor(v.n / 5), rest = v.n % 5, gw = 4 * gap + 6 * s;
      const w = groups * (gw + 26 * s) + rest * gap + 12 * s;
      return <Svg width={Math.max(w, 30 * s)} height={h + 8}>
        {Array.from({ length: groups }, (_, gi) => {
          const x0 = 8 * s + gi * (gw + 26 * s);
          return <G key={gi}>
            {[0, 1, 2, 3].map(k => <Line key={k} x1={x0 + k * gap} y1={4} x2={x0 + k * gap} y2={h} stroke={ink} strokeWidth={5 * s} strokeLinecap="round" />)}
            <Line x1={x0 - 8 * s} y1={h * 0.78} x2={x0 + 3 * gap + 8 * s} y2={h * 0.22} stroke={ink} strokeWidth={5 * s} strokeLinecap="round" />
          </G>;
        })}
        {Array.from({ length: rest }, (_, k) => { const x = 8 * s + groups * (gw + 26 * s) + k * gap; return <Line key={'r' + k} x1={x} y1={4} x2={x} y2={h} stroke={ink} strokeWidth={5 * s} strokeLinecap="round" />; })}
      </Svg>;
    }
    case 'tenframe': {
      const frames = Math.max(1, Math.ceil(v.n / 10)), c = 46 * s;
      return <View style={{ flexDirection: 'row', gap: 18 * s }}>{Array.from({ length: frames }, (_, f) => (
        <Svg key={f} width={c * 5 + 6} height={c * 2 + 6}>
          {Array.from({ length: 10 }, (_, i) => {
            const x = 3 + (i % 5) * c, y = 3 + Math.floor(i / 5) * c, on = f * 10 + i < v.n;
            return <G key={i}><Rect x={x} y={y} width={c} height={c} fill="#fff" stroke={ink} strokeWidth={2} />{on && <Circle cx={x + c / 2} cy={y + c / 2} r={c * 0.36} fill={p.main} />}</G>;
          })}
        </Svg>))}</View>;
    }
    case 'blocks': {
      const u = 9 * s;
      return <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16 * s }}>
        {Array.from({ length: v.hundreds }, (_, i) => <Svg key={'h' + i} width={u * 10 + 2} height={u * 10 + 2}>{Array.from({ length: 100 }, (_, k) => <Rect key={k} x={1 + (k % 10) * u} y={1 + Math.floor(k / 10) * u} width={u} height={u} fill="#5aa9ff" stroke="#1d5fae" strokeWidth={0.8} />)}</Svg>)}
        {Array.from({ length: v.tens }, (_, i) => <Svg key={'t' + i} width={u + 2} height={u * 10 + 2}>{Array.from({ length: 10 }, (_, k) => <Rect key={k} x={1} y={1 + k * u} width={u} height={u} fill="#4ccf8f" stroke="#1b8a55" strokeWidth={0.8} />)}</Svg>)}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: u * 3.6, gap: 2 }}>{Array.from({ length: v.ones }, (_, i) => <Svg key={'o' + i} width={u} height={u}><Rect x={0.5} y={0.5} width={u - 1} height={u - 1} fill="#ffb84d" stroke="#b97500" strokeWidth={0.8} /></Svg>)}</View>
      </View>;
    }
    case 'clock': {
      const r = 110 * s, c = r + 4, ma = (v.m / 60) * Math.PI * 2, ha = ((v.h % 12) / 12 + v.m / 720) * Math.PI * 2;
      return <Svg width={c * 2} height={c * 2}>
        <Circle cx={c} cy={c} r={r} fill="#fff" stroke={ink} strokeWidth={6 * s} />
        {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0; return <Line key={i} x1={c + Math.sin(a) * r * (big ? 0.84 : 0.9)} y1={c - Math.cos(a) * r * (big ? 0.84 : 0.9)} x2={c + Math.sin(a) * r * 0.96} y2={c - Math.cos(a) * r * 0.96} stroke={ink} strokeWidth={big ? 3 * s : 1.2 * s} />; })}
        {Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) / 12) * Math.PI * 2; return <SvgText key={i} x={c + Math.sin(a) * r * 0.68} y={c - Math.cos(a) * r * 0.68 + 9 * s} fontSize={26 * s} fontWeight="700" fill={ink} textAnchor="middle">{i + 1}</SvgText>; })}
        <Line x1={c} y1={c} x2={c + Math.sin(ha) * r * 0.5} y2={c - Math.cos(ha) * r * 0.5} stroke={ink} strokeWidth={9 * s} strokeLinecap="round" />
        <Line x1={c} y1={c} x2={c + Math.sin(ma) * r * 0.78} y2={c - Math.cos(ma) * r * 0.78} stroke={p.main} strokeWidth={6 * s} strokeLinecap="round" />
        <Circle cx={c} cy={c} r={8 * s} fill={ink} />
      </Svg>;
    }
    case 'coins':
      return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 * s, justifyContent: 'center', maxWidth: 700 * s }}>{v.coins.map((k, i) => {
        const c = COIN[k], r = c.r * 2.1 * s;
        return <Svg key={i} width={r * 2 + 4} height={r * 2 + 4}><Circle cx={r + 2} cy={r + 2} r={r} fill={c.fill} stroke={c.edge} strokeWidth={4 * s} /><Circle cx={r + 2} cy={r + 2} r={r * 0.8} fill="none" stroke={c.edge} strokeWidth={1.5 * s} opacity={0.6} /><SvgText x={r + 2} y={r + 2 + r * 0.22} fontSize={r * 0.62} fontWeight="800" fill={c.edge} textAnchor="middle">{c.label}</SvgText></Svg>;
      })}</View>;
    case 'fraction': {
      if (v.shape === 'bar') {
        const w = 420 * s, h = 70 * s;
        return <Svg width={w + 6} height={h + 6}>{Array.from({ length: v.den }, (_, i) => <Rect key={i} x={3 + (i * w) / v.den} y={3} width={w / v.den} height={h} fill={i < v.num ? p.main : '#fff'} stroke={ink} strokeWidth={3} />)}</Svg>;
      }
      const r = 100 * s, c = r + 4;
      if (v.den === 1) return <Svg width={c * 2} height={c * 2}><Circle cx={c} cy={c} r={r} fill={v.num ? p.main : '#fff'} stroke={ink} strokeWidth={4} /></Svg>;
      return <Svg width={c * 2} height={c * 2}>{Array.from({ length: v.den }, (_, i) => {
        const a0 = (i / v.den) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / v.den) * Math.PI * 2 - Math.PI / 2, big = a1 - a0 > Math.PI ? 1 : 0;
        const d = `M${c} ${c} L${c + Math.cos(a0) * r} ${c + Math.sin(a0) * r} A${r} ${r} 0 ${big} 1 ${c + Math.cos(a1) * r} ${c + Math.sin(a1) * r} Z`;
        return <Path key={i} d={d} fill={i < v.num ? p.main : '#fff'} stroke={ink} strokeWidth={3} />;
      })}</Svg>;
    }
    case 'array':
      return <View style={{ gap: 6 * s }}>{Array.from({ length: v.rows }, (_, r) => <View key={r} style={{ flexDirection: 'row', gap: 8 * s }}>{Array.from({ length: v.cols }, (_, c) => v.e ? <Text key={c} style={{ fontSize: 34 * s }}>{v.e}</Text> : <View key={c} style={{ width: 30 * s, height: 30 * s, borderRadius: 15 * s, backgroundColor: p.main }} />)}</View>)}</View>;
    case 'numberline': {
      const w = 760 * s, n = Math.round((v.to - v.from) / v.step), dx = w / n, y = 60 * s;
      return <Svg width={w + 40 * s} height={110 * s}>
        <Line x1={20 * s} y1={y} x2={w + 20 * s} y2={y} stroke={ink} strokeWidth={4 * s} />
        {Array.from({ length: n + 1 }, (_, i) => { const x = 20 * s + i * dx, val = +(v.from + i * v.step).toFixed(2), hit = v.mark !== undefined && Math.abs(val - v.mark) < 1e-6; return <G key={i}><Line x1={x} y1={y - 12 * s} x2={x} y2={y + 12 * s} stroke={ink} strokeWidth={3 * s} /><SvgText x={x} y={y + 42 * s} fontSize={22 * s} fontWeight="700" fill={hit ? p.deep : ink} textAnchor="middle">{v.labels?.[i] ?? String(val)}</SvgText>{hit && <Circle cx={x} cy={y} r={11 * s} fill={p.main} />}</G>; })}
        {(v.jumps ?? []).map((j, i) => { const x0 = 20 * s + ((j - v.from) / v.step) * dx, x1 = x0 + dx; return <Path key={'j' + i} d={`M${x0} ${y - 6 * s} Q${(x0 + x1) / 2} ${y - 50 * s} ${x1} ${y - 6 * s}`} stroke={p.deep} strokeWidth={3 * s} fill="none" />; })}
      </Svg>;
    }
    case 'bars': {
      const mx = Math.max(...v.values, 1), bw = 70 * s, gap = 28 * s, h = 190 * s, W = v.values.length * (bw + gap) + 50 * s;
      return <View style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: F.round, fontSize: 22 * s, color: ink, marginBottom: 6 * s }}>{v.title}</Text>
        <Svg width={W} height={h + 50 * s}>
          {Array.from({ length: mx + 1 }, (_, i) => <G key={i}><Line x1={40 * s} y1={h - (i / mx) * h + 6} x2={W} y2={h - (i / mx) * h + 6} stroke="#ddd" strokeWidth={1} /><SvgText x={30 * s} y={h - (i / mx) * h + 12} fontSize={16 * s} fill={ink} textAnchor="end">{i}</SvgText></G>)}
          {v.values.map((val, i) => <G key={'b' + i}><Rect x={50 * s + i * (bw + gap)} y={h - (val / mx) * h + 6} width={bw} height={(val / mx) * h} rx={6} fill={[p.main, p.accent, '#3fcf9a', '#ffb84d', '#5aa9ff'][i % 5]} /><SvgText x={50 * s + i * (bw + gap) + bw / 2} y={h + 36 * s} fontSize={18 * s} fontWeight="700" fill={ink} textAnchor="middle">{v.labels[i]}</SvgText></G>)}
        </Svg>
      </View>;
    }
    case 'shape': return <ShapePic name={v.shape} size={190 * s} color={p.main} ink={ink} />;
    case 'position': {
      const E = (e: string, extra: object = {}) => <Text style={[{ fontSize: 86 * s }, extra]}>{e}</Text>;
      if (v.where === 'beside') return <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 * s }}>{E(v.a)}{E(v.b)}</View>;
      if (v.where === 'above') return <View style={{ alignItems: 'center' }}>{E(v.a)}{E(v.b, { marginTop: -10 * s })}</View>;
      if (v.where === 'below') return <View style={{ alignItems: 'center' }}>{E(v.b)}{E(v.a, { marginTop: -10 * s })}</View>;
      if (v.where === 'inside') return <View style={{ alignItems: 'center', justifyContent: 'center' }}>{E(v.b, { fontSize: 150 * s })}<Text style={{ position: 'absolute', fontSize: 52 * s, top: 46 * s }}>{v.a}</Text></View>;
      return <View style={{ alignItems: 'center', justifyContent: 'center' }}>{E(v.a, { fontSize: 70 * s, position: 'absolute', top: -14 * s, left: 46 * s, opacity: 0.9 })}{E(v.b, { fontSize: 120 * s })}</View>;
    }
    case 'big':
      return <Text style={{ fontFamily: v.font === 'round' ? F.bubble : v.font === 'math' ? F.bubble : F.read, fontSize: (v.text.length > 14 ? 54 : v.text.length > 8 ? 72 : 96) * s, color: ink, textAlign: 'center' }}>{v.text}</Text>;
    case 'vertical': {
      const width = Math.max(v.top.length, v.bottom.length + 1);
      const pad = (t: string) => t.padStart(width, ' ');
      return <View style={{ alignItems: 'flex-end', paddingHorizontal: 20 * s }}>
        <Text style={{ fontFamily: 'Courier', fontWeight: '700', fontSize: 64 * s, color: ink, letterSpacing: 8 * s }}>{pad(v.top)}</Text>
        <Text style={{ fontFamily: 'Courier', fontWeight: '700', fontSize: 64 * s, color: ink, letterSpacing: 8 * s }}>{v.op + pad(v.bottom).slice(1)}</Text>
        <View style={{ height: 5 * s, backgroundColor: ink, alignSelf: 'stretch', marginTop: 4 * s }} />
      </View>;
    }
    case 'ruler': {
      const per = v.unit === 'in' ? 62 * s : 26 * s, max = v.unit === 'in' ? 8 : 20, w = per * max + 30 * s;
      return <Svg width={w} height={160 * s}>
        <Rect x={10 * s} y={20 * s} width={per * v.length} height={36 * s} rx={8 * s} fill={p.main} />
        <Rect x={10 * s} y={74 * s} width={per * max} height={60 * s} fill="#ffe38a" stroke={ink} strokeWidth={2} />
        {Array.from({ length: max + 1 }, (_, i) => <G key={i}><Line x1={10 * s + i * per} y1={74 * s} x2={10 * s + i * per} y2={104 * s} stroke={ink} strokeWidth={2} /><SvgText x={10 * s + i * per} y={126 * s} fontSize={18 * s} fill={ink} textAnchor="middle">{i}</SvgText></G>)}
      </Svg>;
    }
    case 'verse':
      return <View style={{ maxWidth: 800 * s, alignItems: 'center' }}>
        <Text style={{ fontFamily: F.read, fontSize: (v.text.length > 90 ? 32 : 40) * s, lineHeight: (v.text.length > 90 ? 44 : 54) * s, color: ink, textAlign: 'center' }}>{'“' + v.text + '”'}</Text>
        {v.ref && <Text style={{ fontFamily: F.round, fontSize: 24 * s, color: p.deep, marginTop: 8 * s }}>{v.ref}</Text>}
      </View>;
    default: return null;
  }
}

/** Flat 2D and simple 3D shapes. */
export function ShapePic({ name, size, color, ink }: { name: string; size: number; color: string; ink: string }) {
  const S = size, sw = Math.max(3, size / 40), m = S / 2;
  const reg = (n: number, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * Math.PI * 2; return `${m + Math.cos(a) * S * 0.44},${m + Math.sin(a) * S * 0.44}`; }).join(' ');
  const body: Record<string, React.ReactNode> = {
    circle: <Circle cx={m} cy={m} r={S * 0.44} fill={color} stroke={ink} strokeWidth={sw} />,
    square: <Rect x={S * 0.1} y={S * 0.1} width={S * 0.8} height={S * 0.8} fill={color} stroke={ink} strokeWidth={sw} />,
    rectangle: <Rect x={S * 0.02} y={S * 0.25} width={S * 0.96} height={S * 0.5} fill={color} stroke={ink} strokeWidth={sw} />,
    triangle: <Polygon points={reg(3)} fill={color} stroke={ink} strokeWidth={sw} />,
    pentagon: <Polygon points={reg(5)} fill={color} stroke={ink} strokeWidth={sw} />,
    hexagon: <Polygon points={reg(6, 0)} fill={color} stroke={ink} strokeWidth={sw} />,
    octagon: <Polygon points={reg(8, Math.PI / 8)} fill={color} stroke={ink} strokeWidth={sw} />,
    rhombus: <Polygon points={`${m},${S * 0.04} ${S * 0.8},${m} ${m},${S * 0.96} ${S * 0.2},${m}`} fill={color} stroke={ink} strokeWidth={sw} />,
    trapezoid: <Polygon points={`${S * 0.25},${S * 0.25} ${S * 0.75},${S * 0.25} ${S * 0.96},${S * 0.75} ${S * 0.04},${S * 0.75}`} fill={color} stroke={ink} strokeWidth={sw} />,
    parallelogram: <Polygon points={`${S * 0.3},${S * 0.25} ${S * 0.96},${S * 0.25} ${S * 0.7},${S * 0.75} ${S * 0.04},${S * 0.75}`} fill={color} stroke={ink} strokeWidth={sw} />,
    kite: <Polygon points={`${m},${S * 0.04} ${S * 0.8},${S * 0.35} ${m},${S * 0.96} ${S * 0.2},${S * 0.35}`} fill={color} stroke={ink} strokeWidth={sw} />,
    oval: <Path d={`M${m} ${S * 0.18} a${S * 0.46} ${S * 0.32} 0 1 0 0.1 0z`} fill={color} stroke={ink} strokeWidth={sw} />,
    star: <Polygon points={Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? S * 0.2 : S * 0.46; return `${m + Math.cos(a) * r},${m + Math.sin(a) * r}`; }).join(' ')} fill={color} stroke={ink} strokeWidth={sw} />,
    heart: <Path d={`M${m} ${S * 0.85} C${S * 0.05} ${S * 0.5} ${S * 0.15} ${S * 0.1} ${m} ${S * 0.3} C${S * 0.85} ${S * 0.1} ${S * 0.95} ${S * 0.5} ${m} ${S * 0.85}Z`} fill={color} stroke={ink} strokeWidth={sw} />,
    cube: <G><Polygon points={`${S * 0.15},${S * 0.35} ${S * 0.55},${S * 0.35} ${S * 0.55},${S * 0.85} ${S * 0.15},${S * 0.85}`} fill={color} stroke={ink} strokeWidth={sw} /><Polygon points={`${S * 0.15},${S * 0.35} ${S * 0.4},${S * 0.12} ${S * 0.8},${S * 0.12} ${S * 0.55},${S * 0.35}`} fill={color} opacity={0.8} stroke={ink} strokeWidth={sw} /><Polygon points={`${S * 0.55},${S * 0.35} ${S * 0.8},${S * 0.12} ${S * 0.8},${S * 0.62} ${S * 0.55},${S * 0.85}`} fill={color} opacity={0.6} stroke={ink} strokeWidth={sw} /></G>,
    sphere: <G><Circle cx={m} cy={m} r={S * 0.42} fill={color} stroke={ink} strokeWidth={sw} /><Path d={`M${S * 0.08} ${m} a${S * 0.42} ${S * 0.12} 0 0 0 ${S * 0.84} 0`} fill="none" stroke={ink} strokeWidth={sw / 2} opacity={0.6} /></G>,
    cylinder: <G><Rect x={S * 0.2} y={S * 0.2} width={S * 0.6} height={S * 0.6} fill={color} stroke={ink} strokeWidth={sw} /><Path d={`M${S * 0.2} ${S * 0.2} a${S * 0.3} ${S * 0.09} 0 1 0 ${S * 0.6} 0 a${S * 0.3} ${S * 0.09} 0 1 0 ${-S * 0.6} 0`} fill={color} stroke={ink} strokeWidth={sw} /><Path d={`M${S * 0.2} ${S * 0.8} a${S * 0.3} ${S * 0.09} 0 0 0 ${S * 0.6} 0`} fill={color} stroke={ink} strokeWidth={sw} /></G>,
    cone: <G><Polygon points={`${m},${S * 0.08} ${S * 0.8},${S * 0.8} ${S * 0.2},${S * 0.8}`} fill={color} stroke={ink} strokeWidth={sw} /><Path d={`M${S * 0.2} ${S * 0.8} a${S * 0.3} ${S * 0.09} 0 0 0 ${S * 0.6} 0`} fill={color} stroke={ink} strokeWidth={sw} /></G>,
    pyramid: <G><Polygon points={`${m},${S * 0.08} ${S * 0.9},${S * 0.75} ${S * 0.5},${S * 0.9} ${S * 0.1},${S * 0.75}`} fill={color} stroke={ink} strokeWidth={sw} /><Line x1={m} y1={S * 0.08} x2={S * 0.5} y2={S * 0.9} stroke={ink} strokeWidth={sw} /></G>,
  };
  const [base, axis] = name.split('|');
  return <Svg width={S} height={S}>{body[base] ?? body.circle}{axis === 'v' && <Line x1={m} y1={0} x2={m} y2={S} stroke={ink} strokeWidth={sw} strokeDasharray={`${sw * 3} ${sw * 2}`} />}{axis === 'h' && <Line x1={0} y1={m} x2={S} y2={m} stroke={ink} strokeWidth={sw} strokeDasharray={`${sw * 3} ${sw * 2}`} />}{axis === 'd' && <Line x1={0} y1={0} x2={S} y2={S} stroke={ink} strokeWidth={sw} strokeDasharray={`${sw * 3} ${sw * 2}`} />}</Svg>;
}
