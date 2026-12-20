// One subject's school year: four quarters, nine weeks each, a row of stations per week.
// A station opens when the one before it has 2 stars (unless the path opens them).
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SUBJECTS, SubjectId } from '../core/types';
import { useProfiles } from '../core/profile';
import { DAY_NAMES, QUARTER_NAMES } from '../curriculum/year';
import { nextStation, stations, Station } from '../paths/stations';
import { Frame } from '../ui/Frame';
import { useScale } from '../ui/Kit';
import { Lock, Star } from '../ui/Icons';
import { useWorld } from '../ui/worldArt';
import { F } from '../ui/theme';
import { canTestOut, testId } from '../paths/testOut';
import { helpId, skillOf, struggling } from '../skills/help';

export default function CourseMap({ subject, onPlay, onHome }: { subject: SubjectId; onPlay: (levelId: string) => void; onHome: () => void }) {
  const s = useScale();
  const { child } = useProfiles();
  const { p } = useWorld();
  const { list } = useMemo(() => stations(child!, subject), [child, subject]);
  const nx = nextStation(list);
  const [q, setQ] = useState(nx?.quarter ?? 0);
  const weeks = useMemo(() => {
    const m = new Map<number, Station[]>();
    for (const st of list.filter(x => x.quarter === q)) { if (!m.has(st.week)) m.set(st.week, []); m.get(st.week)!.push(st); }
    return [...m.entries()];
  }, [list, q]);
  const testable = useMemo(() => new Set(weeks.map(([w]) => w).filter(w => canTestOut(child!, subject, w))), [weeks, child, subject]);
  const sub = SUBJECTS[subject];
  const startIndex = Math.max(0, weeks.findIndex(([, sts]) => sts.includes(nx!)));

  return (
    <Frame title={sub.name} onHome={onHome} guide={false}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12 * s, marginBottom: 12 * s }}>
        {QUARTER_NAMES.map((n, i) => (
          <Pressable key={n} onPress={() => setQ(i)} style={{ paddingVertical: 10 * s, paddingHorizontal: 22 * s, borderRadius: 999, backgroundColor: q === i ? p.main : 'rgba(255,255,255,0.9)', borderWidth: 4 * s, borderColor: '#fff' }}>
            <Text style={{ fontFamily: F.bubble, fontSize: 20 * s, color: q === i ? '#fff' : p.ink }}>{n}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={weeks}
        key={q}
        initialScrollIndex={q === nx?.quarter ? startIndex : 0}
        getItemLayout={(_, i) => ({ length: 150 * s, offset: 150 * s * i, index: i })}
        keyExtractor={([w]) => String(w)}
        contentContainerStyle={{ paddingBottom: 40 * s, paddingHorizontal: 30 * s }}
        renderItem={({ item: [w, sts] }) => (
          <View style={{ height: 138 * s, marginBottom: 12 * s, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.93)', borderRadius: 28 * s, paddingHorizontal: 22 * s, gap: 16 * s }}>
            <View style={{ width: 230 * s }}>
              <Text style={{ fontFamily: F.round, fontSize: 18 * s, color: '#6b6282' }}>Week {w}</Text>
              <Text numberOfLines={2} style={{ fontFamily: F.bubble, fontSize: 23 * s, color: p.ink }}>{sts[0].level.title}</Text>
              {testable.has(w) && (
                <Pressable onPress={() => onPlay(testId(subject, w))} style={{ alignSelf: 'flex-start', marginTop: 6 * s, backgroundColor: '#fff', borderWidth: 3 * s, borderColor: p.main, borderRadius: 999, paddingVertical: 4 * s, paddingHorizontal: 14 * s }}>
                  <Text style={{ fontFamily: F.bubble, fontSize: 16 * s, color: p.deep }}>⚡ Test out</Text>
                </Pressable>
              )}
              {struggling(child!, skillOf(sts[0].level.id)) && (
                <Pressable onPress={() => onPlay(helpId(skillOf(sts[0].level.id)))} style={{ alignSelf: 'flex-start', marginTop: 6 * s, backgroundColor: p.main, borderRadius: 999, paddingVertical: 5 * s, paddingHorizontal: 14 * s }}>
                  <Text style={{ fontFamily: F.bubble, fontSize: 16 * s, color: '#fff' }}>💡 Another way</Text>
                </Pressable>
              )}
            </View>
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-around' }}>
              {sts.map(st => {
                const here = st === nx;
                return (
                  <Pressable key={st.level.id} disabled={!st.open} onPress={() => onPlay(st.level.id)} style={{ alignItems: 'center', width: 120 * s }}>
                    <View style={{ width: 74 * s, height: 74 * s, borderRadius: 37 * s, alignItems: 'center', justifyContent: 'center',
                      backgroundColor: !st.open ? '#cfc8dc' : st.best >= 2 ? sub.color : here ? p.main : '#fff',
                      borderWidth: 5 * s, borderColor: here ? p.deep : '#fff', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 3 } }}>
                      {!st.open ? <Lock size={30 * s} /> : <Text style={{ fontFamily: F.bubble, fontSize: 28 * s, color: st.best >= 2 || here ? '#fff' : p.ink }}>{st.day === 5 ? '✓' : st.day}</Text>}
                    </View>
                    {st.paid && <Text style={{ position: 'absolute', top: -6 * s, right: 14 * s, fontSize: 24 * s }}>💎</Text>}
                    <Text numberOfLines={1} style={{ fontFamily: F.round, fontSize: 15 * s, color: '#4d4566', marginTop: 4 * s }}>{DAY_NAMES[st.day - 1]}</Text>
                    <View style={{ flexDirection: 'row', height: 18 * s }}>
                      {[1, 2, 3].map(k => <Star key={k} size={17 * s} color={st.best >= k ? '#ffc93c' : '#e3ddee'} />)}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      />
    </Frame>
  );
}
