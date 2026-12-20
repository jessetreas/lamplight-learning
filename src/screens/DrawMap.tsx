// Listen & Draw: a path of drawing levels. Two stars open the next one, like every other lesson.
import React, { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { PASS, getState, useProfiles } from '../core/profile';
import { say } from '../core/voice';
import { ladderFor } from '../draw/ladder';
export const activeLadder = () => { const s = getState(); return ladderFor(s.children.find(c => c.id === s.active)?.grade ?? 0); };
import { Frame } from '../ui/Frame';
import { Btn3D, useScale } from '../ui/Kit';
import { Star } from '../ui/Icons';
import { F } from '../ui/theme';
import { useWorld } from '../ui/worldArt';

/** Levels anyone can play before the app is unlocked. */
export const FREE_DRAW = 4;

export function drawOpen(i: number): { open: boolean; paid: boolean } {
  const { child, settings } = { child: getState().children.find(c => c.id === getState().active), settings: getState().settings };
  const L = activeLadder();
  const prev = i === 0 ? PASS : child?.levels[L[i - 1].id]?.best ?? 0;
  return { open: i === 0 || prev >= PASS || !!child?.plan.free, paid: !settings.unlocked && i >= FREE_DRAW };
}

export default function DrawMap({ onHome, onPlay, onLocked }: { onHome: () => void; onPlay: (id: string) => void; onLocked: () => void }) {
  const s = useScale();
  const { child } = useProfiles();
  const { p } = useWorld();
  useEffect(() => { say('Listen and draw! Pick a level.'); }, []);
  if (!child) return null;
  const tile = 200 * s;
  return (
    <Frame title="Listen & Draw" onHome={onHome}>
      <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 * s, justifyContent: 'center', paddingVertical: 12 * s, paddingBottom: 40 * s, paddingLeft: 130 * s }} showsVerticalScrollIndicator={false}>
        {activeLadder().map((l, i) => {
          const best = child.levels[l.id]?.best ?? 0;
          const { open, paid } = drawOpen(i);
          return (
            <Btn3D key={l.id} onPress={() => (paid ? onLocked() : open ? onPlay(l.id) : say('Get 2 stars on the level before to open this one.'))}
              color={open ? '#ffffff' : '#e9e4f2'} shade={open ? p.main : '#bdb3cf'} w={tile} h={170 * s} radius={30 * s}>
              <View style={{ alignItems: 'center', gap: 4 * s, paddingHorizontal: 10 * s }}>
                <Text style={{ fontFamily: F.bubble, fontSize: 34 * s, color: open ? p.deep : '#8d84a3' }}>{open ? i + 1 : '🔒'}</Text>
                <Text numberOfLines={2} adjustsFontSizeToFit style={{ fontFamily: F.round, fontSize: 19 * s, color: '#2b2140', textAlign: 'center' }}>{l.title}</Text>
                <View style={{ flexDirection: 'row', gap: 2 * s }}>
                  {[0, 1, 2].map(k => <Star key={k} size={24 * s} color={k < best ? '#ffc93c' : '#e4dcef'} />)}
                </View>
                {paid && <Text style={{ fontFamily: F.round, fontSize: 14 * s, color: '#8d84a3' }}>Full version</Text>}
              </View>
            </Btn3D>
          );
        })}
      </ScrollView>
    </Frame>
  );
}
