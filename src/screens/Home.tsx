// The child's home: a greeting from their guide and a tile for each subject, showing the week
// they're on and how much of the year is done. Grown-ups get in through the small button.
import React, { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SUBJECTS, SubjectId } from '../core/types';
import { useProfiles } from '../core/profile';
import { sayAll } from '../core/voice';
let greeted: string | null = null;
import { DAY_NAMES } from '../curriculum/year';
import { childSubjects } from '../paths/plan';
import { nextStation, stations, yearProgress } from '../paths/stations';
import { Frame } from '../ui/Frame';
import { Btn3D, useScale } from '../ui/Kit';
import { useWorld } from '../ui/worldArt';
import { F } from '../ui/theme';
import { VoiceStatus } from '../ui/VoiceStatus';
import { nameLine } from '../play/Runner';
import { ladderFor } from '../draw/ladder';
const drawDone = (c: any) => ladderFor(c.grade).filter(l => (c.levels[l.id]?.best ?? 0) >= 2).length;

export default function Home({ onSubject, onPlay, onPlace, onGrownups, onDraw }: {
  onDraw?: () => void; onSubject: (s: SubjectId) => void; onPlay: (s: SubjectId, levelId: string) => void; onPlace: (s: SubjectId) => void; onGrownups: () => void;
}) {
  const s = useScale();
  const { child } = useProfiles();
  const { world, p } = useWorld();
  // the greeting plays once when the app opens (and when another child is picked), not every visit home
  useEffect(() => {
    if (!child || greeted === child.id) return;
    greeted = child.id;
    const h = new Date().getHours();
    sayAll([nameLine(child.name), `${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}! What do you want to learn today?`]);
  }, [child?.id]);
  if (!child) return null;
  const subs = childSubjects(child);
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const cols = subs.length + 1 > 6 ? 3 : 2;
  const tileW = (cols === 3 ? 250 : 330) * s;

  return (
    <Frame bg="home" guideSide="left">
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 14 * s, height: 86 * s }}>
        <View style={{ flex: 1 }}><VoiceStatus ink={p.ink} /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 * s, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, paddingVertical: 8 * s, paddingHorizontal: 18 * s }}>
          <Text style={{ fontSize: 28 * s }}>{world.emoji}</Text>
          <Text style={{ fontFamily: F.bubble, fontSize: 28 * s, color: p.ink }}>{child.treasure} {world.treasure}</Text>
        </View>
        <Pressable onPress={onGrownups} hitSlop={12} style={{ backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 999, paddingVertical: 10 * s, paddingHorizontal: 18 * s }}>
          <Text style={{ fontFamily: F.round, fontSize: 18 * s, color: p.ink }}>🔒 Grown-ups</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <View style={{ width: 330 * s, paddingTop: 10 * s }}>
          <View style={{ backgroundColor: 'rgba(255,255,255,0.93)', borderRadius: 28 * s, padding: 20 * s }}>
            <Text style={{ fontFamily: F.round, fontSize: 22 * s, color: p.ink }}>{hello},</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: F.bubble, fontSize: 44 * s, color: p.deep }}>{child.name}!</Text>
          </View>
        </View>
        <ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 * s, justifyContent: 'center', paddingBottom: 30 * s, paddingTop: 6 * s }} showsVerticalScrollIndicator={false}>
          {subs.map(id => {
            const sub = SUBJECTS[id];
            const placed = child.plan.path !== 'adaptive' || child.plan.subjects[id]?.placedAt !== undefined;
            const { list } = stations(child, id);
            const nx = nextStation(list);
            const pct = yearProgress(list);
            return (
              <View key={id} style={{ width: tileW }}>
                <Btn3D onPress={() => (placed ? onSubject(id) : onPlace(id))} color="#ffffff" shade={sub.color} w={tileW} h={196 * s} radius={34 * s}>
                  <View style={{ alignItems: 'center', gap: 4 * s, width: '100%', paddingHorizontal: 16 * s }}>
                    <Text style={{ fontSize: 54 * s }}>{sub.emoji}</Text>
                    <Text style={{ fontFamily: F.bubble, fontSize: 30 * s, color: '#2b2140' }}>{sub.name}</Text>
                    <Text numberOfLines={1} style={{ fontFamily: F.round, fontSize: 17 * s, color: '#6b6282' }}>
                      {placed ? (nx ? `Week ${nx.week} · ${DAY_NAMES[nx.day - 1]}` : 'Year complete!') : 'Start with a quick check'}
                    </Text>
                    <View style={{ height: 10 * s, alignSelf: 'stretch', backgroundColor: '#eee8f6', borderRadius: 5 * s, overflow: 'hidden', marginTop: 4 * s }}>
                      <View style={{ width: `${Math.round(pct * 100)}%`, height: '100%', backgroundColor: sub.color }} />
                    </View>
                  </View>
                </Btn3D>
                {placed && nx && (
                  <Pressable onPress={() => onPlay(id, nx.level.id)} style={{ position: 'absolute', right: -6 * s, top: -8 * s, backgroundColor: p.main, borderRadius: 999, borderWidth: 4 * s, borderColor: '#fff', paddingVertical: 6 * s, paddingHorizontal: 14 * s }}>
                    <Text style={{ fontFamily: F.bubble, fontSize: 18 * s, color: '#fff' }}>Play ▶</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
          {onDraw && (
            <View style={{ width: tileW }}>
              <Btn3D onPress={onDraw} color="#ffffff" shade="#ff8a3d" w={tileW} h={196 * s} radius={34 * s}>
                <View style={{ alignItems: 'center', gap: 4 * s, width: '100%', paddingHorizontal: 16 * s }}>
                  <Text style={{ fontSize: 54 * s }}>🎨</Text>
                  <Text style={{ fontFamily: F.bubble, fontSize: 30 * s, color: '#2b2140' }}>Listen & Draw</Text>
                  <Text numberOfLines={1} style={{ fontFamily: F.round, fontSize: 17 * s, color: '#6b6282' }}>{drawDone(child)} of {ladderFor(child.grade).length} levels</Text>
                  <View style={{ height: 10 * s, alignSelf: 'stretch', backgroundColor: '#eee8f6', borderRadius: 5 * s, overflow: 'hidden', marginTop: 4 * s }}>
                    <View style={{ width: `${Math.round(drawDone(child) / ladderFor(child.grade).length * 100)}%`, height: '100%', backgroundColor: '#ff8a3d' }} />
                  </View>
                </View>
              </Btn3D>
            </View>
          )}
        </ScrollView>
      </View>
    </Frame>
  );
}
