// Listen & Draw: the drawing game from Whitlee's Game. The guide says what to draw, the child
// draws it with a finger or pencil, and the page checks the shape, color, size and place.
// One ladder for every grade: 10 starter levels (shapes, numbers, one to five steps), then
// colors, sizes, sides of the page, counting, letters and "listen to it all first" memory levels.
import type { Level } from '../core/types';
import { DRAW_LEVELS2, Mission, st } from '../data/more';
import { ADVANCED } from './advanced';

type Shape = 'circle' | 'square' | 'triangle';
const S = {
  circle: () => st('Draw a circle', { kind: 'circle' }),
  square: () => st('Draw a square', { kind: 'square' }),
  triangle: () => st('Draw a triangle', { kind: 'triangle' }),
};
const write = (n: number) => st(`Write the number ${n}`, { kind: 'digit', digit: n });
const thr = (s: Shape, ref: number) => st(`Draw a line through the ${s}`, { kind: 'line', rel: 'through', ref });
const circleAround = (w: string, ref: number) => st(`Draw a circle around the ${w}`, { kind: 'circle', rel: 'around', ref });
const boxAround = (w: string, ref: number) => st(`Draw a box around the ${w}`, { kind: 'square', rel: 'around', ref });
const inSquare = (k: 'circle' | 'triangle', ref: number) => st(`Draw a ${k} inside the square`, { kind: k, rel: 'inside', ref });
const under = (ref: number) => st('Draw a line under the number', { kind: 'line', rel: 'under', ref });
const m = (...steps: Mission['steps']): Mission => ({ steps });

const STARTER: { name: string; missions: Mission[] }[] = [
  { name: 'Shapes', missions: [m(S.circle()), m(S.square()), m(S.triangle())] },
  { name: 'Numbers 1 2 3', missions: [m(write(1)), m(write(2)), m(write(3))] },
  { name: 'Line through it', missions: [m(S.circle(), thr('circle', 0)), m(S.square(), thr('square', 0)), m(S.triangle(), thr('triangle', 0))] },
  { name: 'Numbers 4 5 6', missions: [m(write(4)), m(write(5)), m(write(6))] },
  { name: 'Inside and around', missions: [m(S.square(), inSquare('circle', 0)), m(S.triangle(), circleAround('triangle', 0)), m(S.circle(), boxAround('circle', 0))] },
  { name: 'Numbers 7 8 9', missions: [m(write(7)), m(write(8)), m(write(9))] },
  { name: 'Number games', missions: [m(write(3), boxAround('number', 0)), m(write(5), under(0)), m(write(7), circleAround('number', 0))] },
  { name: 'Three steps', missions: [
    m(S.triangle(), thr('triangle', 0), circleAround('triangle', 0)),
    m(S.square(), inSquare('triangle', 0), thr('square', 0)),
    m(write(4), under(0), circleAround('number', 0)),
  ] },
  { name: 'Four steps', missions: [
    m(S.circle(), thr('circle', 0), boxAround('circle', 0), write(2)),
    m(S.square(), inSquare('circle', 0), thr('square', 0), write(6)),
    m(write(8), boxAround('number', 0), S.triangle(), thr('triangle', 2)),
  ] },
  { name: 'Five steps', missions: [
    m(S.triangle(), thr('triangle', 0), circleAround('triangle', 0), write(3), boxAround('number', 3)),
    m(S.square(), inSquare('circle', 0), thr('square', 0), write(5), under(3)),
    m(S.circle(), boxAround('circle', 0), write(9), circleAround('number', 2), thr('circle', 0)),
  ] },
];

const toLevels = (list: { name: string; missions: Mission[] }[], prefix: string): Level[] => list.map((L, i) => ({
  id: `${prefix}${i + 1}`,
  title: L.name,
  make: () => L.missions.map(mission => ({ k: 'draw', mission }) as any),
}));
export const DRAW_PREFIX = 'draw:';
/** Kindergarten to 2nd grade: the starter levels from Whitlee's Game, then colors, sizes, places and memory. */
export const DRAW_LADDER: Level[] = toLevels([...STARTER, ...DRAW_LEVELS2], DRAW_PREFIX);
/** 3rd to 5th grade: a few of the harder picture levels to warm up, then the thinking levels. */
const WARM = DRAW_LEVELS2.filter(l => ['Count and color', 'Above and below', 'Remember three again', 'Remember four'].includes(l.name));
export const DRAW_LADDER_UPPER: Level[] = toLevels([...WARM, ...ADVANCED], 'drawx:');
export const ladderFor = (grade: number) => (grade >= 3 ? DRAW_LADDER_UPPER : DRAW_LADDER);
export const drawLevel = (id: string) => [...DRAW_LADDER, ...DRAW_LADDER_UPPER].find(l => l.id === id);
