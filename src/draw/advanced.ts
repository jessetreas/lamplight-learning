// Listen & Draw for 3rd to 5th grade: the same drawing checks, but the directions make them think:
// position words, math inside the directions, clues instead of color names, if-then choices,
// "before" and "after" out of order, and memory pictures of four and five steps.
import { Mission, ink, st } from '../data/more';

const m = (...steps: Mission['steps']): Mission => ({ steps });
const mem = (...steps: Mission['steps']): Mission => ({ steps, memory: true });

export const ADVANCED: { name: string; missions: Mission[] }[] = [
  { name: 'Position words', missions: [
    m(st('Draw a triangle in the top half of the page', { kind: 'triangle', where: 'top' }), st('Draw a square below the triangle', { kind: 'square', rel: 'under', ref: 0 })),
    m(st('Draw a circle on the right side of the page', { kind: 'circle', where: 'right' }), st('Draw a triangle to the left of the circle', { kind: 'triangle', rel: 'leftOf', ref: 0 })),
    m(st('Draw a large square', { kind: 'square', size: 'big' }), st('Draw a small circle inside the square', { kind: 'circle', size: 'small', rel: 'inside', ref: 0 }), st('Draw a line beneath the square', { kind: 'line', rel: 'under', ref: 0 })),
  ] },
  { name: 'Math in the directions', missions: [
    m(st('Draw as many circles as 12 divided by 4', { kind: 'circle', count: 3 })),
    m(st('Write the number that is 3 less than 10', { kind: 'digit', digit: 7 }), st('Draw a line under the number', { kind: 'line', rel: 'under', ref: 0 })),
    m(st('Draw as many lines as 2 times 2', { kind: 'line', count: 4 })),
  ] },
  { name: 'Color clues', missions: [
    m(st('Use the color of grass to draw a square', { kind: 'square', color: ink('green') }), st('Use the color of the sky to draw a circle inside it', { kind: 'circle', color: ink('blue'), rel: 'inside', ref: 0 })),
    m(st('Use the color of a pumpkin to draw a triangle', { kind: 'triangle', color: ink('orange') }), st('Use the color of a lemon to draw a line through it', { kind: 'line', color: ink('yellow'), rel: 'through', ref: 0 })),
    m(st('Use the color of grapes to draw two circles', { kind: 'circle', count: 2, color: ink('purple') })),
  ] },
  { name: 'Shape riddles', missions: [
    m(st('Draw a shape with no corners', { kind: 'circle' }), st('Draw a shape with three corners inside it', { kind: 'triangle', rel: 'inside', ref: 0 })),
    m(st('Draw a shape with four equal sides', { kind: 'square' }), st('Draw a shape with no corners to the right of it', { kind: 'circle', rel: 'rightOf', ref: 0 })),
    m(st('Draw a shape with three sides on the left side of the page', { kind: 'triangle', where: 'left' }), st('Draw a shape with four sides around it', { kind: 'square', rel: 'around', ref: 0 })),
  ] },
  { name: 'If, then', missions: [
    m(st('If a triangle has three sides, draw a circle on the right side. If not, draw a square', { kind: 'circle', where: 'right' })),
    m(st('If 5 plus 5 is 11, draw a triangle. If not, draw a square at the top', { kind: 'square', where: 'top' })),
    m(st('If a week has seven days, write the number 7. If not, write the number 5', { kind: 'digit', digit: 7 }), st('Draw a circle around the number', { kind: 'circle', rel: 'around', ref: 0 })),
  ] },
  { name: 'Before and after', missions: [
    mem(st('Before you draw a circle, draw a square on the left side', { kind: 'square', where: 'left' }, 'Listen. Draw a circle on the right side. But before you draw the circle, draw a square on the left side.'), st('Now draw the circle on the right side', { kind: 'circle', where: 'right' }, 'Then draw the circle on the right side.')),
    mem(st('First write the number 9', { kind: 'digit', digit: 9 }, 'Write the number 9, and after that, draw a box around it.'), st('After that, draw a box around it', { kind: 'square', rel: 'around', ref: 0 }, 'Remember: the number first, then the box.')),
    mem(st('Before the triangle, draw a line at the bottom', { kind: 'line', where: 'bottom' }, 'Draw a triangle above a line. Draw the line at the bottom first.'), st('Then draw the triangle above the line', { kind: 'triangle', rel: 'above', ref: 0 }, 'Then draw the triangle above the line.')),
  ] },
  { name: 'Number sense', missions: [
    m(st('Write the even number between 7 and 9', { kind: 'digit', digit: 8 }), st('Draw a line through it', { kind: 'line', rel: 'through', ref: 0 })),
    m(st('Write the number of sides on a square', { kind: 'digit', digit: 4 }), st('Draw a triangle to the right of it', { kind: 'triangle', rel: 'rightOf', ref: 0 })),
    m(st('Draw as many triangles as the number of sides on a triangle', { kind: 'triangle', count: 3 })),
  ] },
  { name: 'Letter puzzles', missions: [
    m(st('Write the first letter of the word Bible as a capital', { kind: 'letter', ch: 'B' }), st('Draw a circle around the letter', { kind: 'circle', rel: 'around', ref: 0 })),
    m(st('Write the last letter of the word Jesus', { kind: 'letter', ch: 's' }), st('Draw a line under the letter', { kind: 'line', rel: 'under', ref: 0 })),
    m(st('Write the letter that comes after L as a capital', { kind: 'letter', ch: 'M' }), st('Draw a box around it', { kind: 'square', rel: 'around', ref: 0 })),
  ] },
  { name: 'Remember four', missions: [
    mem(st('First, draw a large green circle', { kind: 'circle', size: 'big', color: ink('green') }), st('Next, draw a small triangle inside it', { kind: 'triangle', size: 'small', rel: 'inside', ref: 0 }), st('Then draw a line under the circle', { kind: 'line', rel: 'under', ref: 0 }), st('Last, write the number 3 to the right of the circle', { kind: 'digit', digit: 3, rel: 'rightOf', ref: 0 })),
    mem(st('First, draw 2 blue squares at the top', { kind: 'square', count: 2, color: ink('blue'), where: 'top' }), st('Next, draw a pink circle at the bottom', { kind: 'circle', color: ink('pink'), where: 'bottom' }), st('Then draw a line through the circle', { kind: 'line', rel: 'through', ref: 1 }), st('Last, write the number 6 to the left of the circle', { kind: 'digit', digit: 6, rel: 'leftOf', ref: 1 })),
  ] },
  { name: 'Think it through', missions: [
    m(st('Draw as many circles as the number of legs on a dog', { kind: 'circle', count: 4 })),
    m(st('Write the number of days in a week minus 2', { kind: 'digit', digit: 5 }), st('Use the color of a strawberry to draw a circle around it', { kind: 'circle', color: ink('pink'), rel: 'around', ref: 0 })),
    m(st('If a square is round, draw a circle. If not, draw a triangle on the left side', { kind: 'triangle', where: 'left' }), st('Draw a line through the triangle', { kind: 'line', rel: 'through', ref: 0 })),
  ] },
  { name: 'Remember five', missions: [
    mem(st('First, draw a square on the left side', { kind: 'square', where: 'left' }), st('Next, draw a circle inside it', { kind: 'circle', rel: 'inside', ref: 0 }), st('Then draw a triangle on the right side', { kind: 'triangle', where: 'right' }), st('Then draw a line under the triangle', { kind: 'line', rel: 'under', ref: 2 }), st('Last, write the number 1 above the triangle', { kind: 'digit', digit: 1, rel: 'above', ref: 2 })),
    mem(st('First, write a capital A', { kind: 'letter', ch: 'A' }), st('Next, draw a circle around it', { kind: 'circle', rel: 'around', ref: 0 }), st('Then draw a square to the right of the circle', { kind: 'square', rel: 'rightOf', ref: 1 }), st('Then draw a line through the square', { kind: 'line', rel: 'through', ref: 2 }), st('Last, write the number 2 under the square', { kind: 'digit', digit: 2, rel: 'under', ref: 2 })),
  ] },
  { name: 'Direction master', missions: [
    mem(st('Draw as many small circles as 10 divided by 5, at the top', { kind: 'circle', count: 2, size: 'small', where: 'top' }), st('Use the color of the sky to draw a large square at the bottom', { kind: 'square', size: 'big', color: ink('blue'), where: 'bottom' }), st('Write the even number between 3 and 5 inside the square', { kind: 'digit', digit: 4, rel: 'inside', ref: 1 })),
    mem(st('Draw a shape with three corners', { kind: 'triangle' }), st('If a triangle has four sides, draw a line under it. If not, draw a circle around it', { kind: 'circle', rel: 'around', ref: 0 }), st('Write the number of corners on the triangle to the right of the circle', { kind: 'digit', digit: 3, rel: 'rightOf', ref: 1 })),
  ] },
];
