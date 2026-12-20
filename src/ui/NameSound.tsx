// "How does the name sound?" A grown-up can spell it out ("Lee-eye-lah") and hear the guide say it.
import React from 'react';
import { View } from 'react-native';
import { say, setNameSound } from '../core/voice';
import { NAME_SOUNDS } from '../core/names';
import { Btn, Field, P, Row } from './Grown';
import { VoiceStatus } from './VoiceStatus';

const ENABLED: boolean = false;
export function NameSound({ name, sayAs, onChange }: { name: string; sayAs: string; onChange: (t: string) => void }) {
  const n = name.trim();
  // Jessica says names from her own recordings, so there is nothing to tune here for now.
  if (!n || ENABLED === false) return null;
  const known = !!NAME_SOUNDS[n.toLowerCase()];
  return (
    <View style={{ gap: 8 }}>
      <P soft>{known ? `We know how to say ${n}. If it sounds wrong, spell it the way it sounds.` : `If the guide says ${n} wrong, spell it the way it sounds, like Lee-eye-lah.`}</P>
      <Row gap={10}>
        <View style={{ flex: 1 }}><Field value={sayAs} onChange={onChange} placeholder={`Sounds like (optional)`} /></View>
        <Btn small kind="quiet" title="🔊 Hear it" onPress={() => { setNameSound(n, sayAs); say(`Hi ${n}! I'm so glad you're here.`); }} />
      </Row>
      <VoiceStatus />
    </View>
  );
}
