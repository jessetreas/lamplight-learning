// The writing surface shared by handwriting and drawing.
// Works with a finger, and with Apple Pencil (or any stylus) it behaves like a real pen:
//  - pressure and tilt shape the line, so it swells and thins like pencil on paper
//  - once a pencil is seen, touches from the hand resting on the screen are ignored (palm rejection)
//  - it watches grip and pressure and offers a gentle tip when a child presses too hard
//    or holds the pencil straight up in a fist
import React, { useMemo, useRef, useState } from 'react';
import { GestureDetector, PointerType, usePanGesture } from 'react-native-gesture-handler';
import { Path } from 'react-native-svg';
import { getStroke } from 'perfect-freehand';
import { getState, setSettings } from '../core/profile';

export type InkPt = { x: number; y: number; p?: number };
export type InkStroke = InkPt[];
export type Tool = 'auto' | 'finger' | 'pencil';
export type InkTip = 'light' | 'grip';

/** Is the pen behaviour on right now? Auto turns it on the first time a pencil touches the screen. */
export const penOn = () => {
  const s = getState().settings;
  return s.tool === 'pencil' || (s.tool !== 'finger' && !!s.penSeen);
};

/** Letter height (points) for handwriting with a pencil: real primary-paper sizes that shrink as children grow. */
export const PEN_LINE: Record<number, number> = { 0: 150, 1: 124, 2: 104, 3: 88, 4: 76, 5: 68 };

const tipsShown = new Set<InkTip>();

type Opts = {
  enabled: boolean;
  onStroke: (s: InkStroke) => void;
  onTip?: (t: InkTip) => void;
};

export function useInk({ enabled, onStroke, onTip }: Opts) {
  const [live, setLive] = useState<InkStroke>([]);
  const [pen, setPen] = useState(penOn());
  const liveRef = useRef<InkStroke>([]);
  const ignore = useRef(false);
  const frame = useRef<number | null>(null);
  const stats = useRef({ n: 0, hard: 0, upright: 0, alt: 0, press: 0 });
  const cb = useRef({ onStroke, onTip, enabled }); cb.current = { onStroke, onTip, enabled };

  const flush = () => { frame.current = null; setLive(liveRef.current); };
  const push = (pt: InkPt) => {
    const l = liveRef.current[liveRef.current.length - 1];
    if (l && Math.hypot(pt.x - l.x, pt.y - l.y) < 1) return;
    liveRef.current = [...liveRef.current, pt];
    if (frame.current == null) frame.current = requestAnimationFrame(flush);
  };
  const pressureOf = (e: any) => {
    const sd = e.stylusData;
    if (e.pointerType !== PointerType.STYLUS || !sd || !(sd.pressure > 0)) return undefined;
    return Math.min(1, Math.max(0.05, sd.pressure));
  };

  const gesture = usePanGesture({
    runOnJS: true,
    disableReanimated: true,
    minDistance: 0,
    maxPointers: 1,
    shouldCancelWhenOutside: false,
    onBegin: (e: any) => {
      ignore.current = !cb.current.enabled;
      const stylus = e.pointerType === PointerType.STYLUS;
      const s = getState().settings;
      if (stylus && s.tool !== 'finger' && !s.penSeen) { setSettings({ penSeen: true }); setPen(true); }
      // palm rejection: with the pencil in use, a finger or the side of a hand draws nothing
      if (!stylus && penOn()) ignore.current = true;
      if (ignore.current) return;
      liveRef.current = [];
      push({ x: e.x, y: e.y, p: pressureOf(e) });
    },
    onUpdate: (e: any) => {
      if (ignore.current) return;
      push({ x: e.x, y: e.y, p: pressureOf(e) });
      const sd = e.stylusData;
      if (e.pointerType === PointerType.STYLUS && sd) {
        // a stylus that cannot report its angle says exactly 90 degrees: leave those out of the grip check
        const known = sd.altitudeAngle > 0 && Math.abs(sd.altitudeAngle - Math.PI / 2) > 0.002;
        const st = stats.current; st.n++; st.press += sd.pressure || 0; st.alt += known ? sd.altitudeAngle : 0.8;
      }
    },
    onFinalize: () => {
      if (frame.current != null) { cancelAnimationFrame(frame.current); frame.current = null; }
      const pts = liveRef.current; liveRef.current = []; setLive([]);
      if (ignore.current) { ignore.current = false; return; }
      if (pts.length) cb.current.onStroke(pts);
      coach();
    },
  });

  // Grip and pressure coaching, judged over several strokes so one slip never triggers it.
  const strokes = useRef<{ press: number; alt: number }[]>([]);
  const coach = () => {
    const st = stats.current;
    if (st.n > 4) strokes.current = [...strokes.current.slice(-7), { press: st.press / st.n, alt: st.alt / st.n }];
    stats.current = { n: 0, hard: 0, upright: 0, alt: 0, press: 0 };
    const recent = strokes.current;
    if (recent.length < 6 || !cb.current.onTip) return;
    const press = recent.reduce((t, r) => t + r.press, 0) / recent.length;
    const alt = recent.reduce((t, r) => t + r.alt, 0) / recent.length;
    // pressing near the pencil's limit on most strokes
    if (press > 0.82 && !tipsShown.has('light')) { tipsShown.add('light'); cb.current.onTip('light'); strokes.current = []; return; }
    // pencil held almost straight up (over ~78 degrees), the sign of a fist grip
    if (alt > 1.36 && !tipsShown.has('grip')) { tipsShown.add('grip'); cb.current.onTip('grip'); strokes.current = []; }
  };

  return { gesture, live, pen, Detector: GestureDetector };
}

/** The words Jessica says for each tip. */
export const TIP_TEXT: Record<InkTip, string> = {
  light: 'Use a light touch. Let the pencil glide, like a feather.',
  grip: 'Pinch your pencil with your thumb and pointer finger, and let it rest on your middle finger. Tip it back toward your shoulder.',
};

const avg = (a: number, b: number) => (a + b) / 2;
/** Turns perfect-freehand's outline into a smooth SVG path. */
function outlinePath(pts: number[][]) {
  if (pts.length < 4) return '';
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} Q${pts[1][0].toFixed(1)},${pts[1][1].toFixed(1)} ${avg(pts[1][0], pts[2][0]).toFixed(1)},${avg(pts[1][1], pts[2][1]).toFixed(1)} T`;
  for (let i = 2; i < pts.length - 1; i++) d += `${avg(pts[i][0], pts[i + 1][0]).toFixed(1)},${avg(pts[i][1], pts[i + 1][1]).toFixed(1)} `;
  return d + 'Z';
}

/** One inked line. With a pencil the width follows pressure; with a finger it follows speed, a little, like a felt pen. */
export const InkPath = React.memo(function InkPath({ stroke, size, color, pen, done = true }: { stroke: InkStroke; size: number; color: string; pen: boolean; done?: boolean }) {
  const d = useMemo(() => {
    const hasP = stroke.some(p => p.p != null);
    const pts = stroke.length === 1 ? [stroke[0], { ...stroke[0], x: stroke[0].x + 0.5 }] : stroke;
    return outlinePath(getStroke(pts.map(p => [p.x, p.y, p.p ?? 0.5]), {
      size,
      thinning: hasP ? 0.62 : 0.18,
      smoothing: 0.55,
      streamline: pen ? 0.22 : 0.4,
      simulatePressure: !hasP,
      start: { cap: true, taper: hasP ? size * 0.6 : 0 },
      end: { cap: true, taper: hasP ? size * 0.9 : 0 },
      last: done,
    }));
  }, [stroke, size, pen, done]);
  return <Path d={d} fill={color} />;
});

/** Stroke width that reads like a pencil line at this letter size. */
export const inkSize = (unit: number, pen: boolean) => pen ? Math.max(4, unit * 0.05) : Math.max(8, unit * 0.065);

