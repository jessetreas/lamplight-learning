// A small pill that shows while the narrator voices are being fetched the first time.
import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { prepareVoices, voiceState, watchVoice, VoiceState } from '../core/voice';
import { useScale } from './Kit';
import { F } from './theme';

export function useVoiceState() {
  const [st, setSt] = useState<VoiceState>(voiceState());
  useEffect(() => watchVoice(setSt), []);
  return st;
}

export function VoiceStatus({ ink = '#3b2a5a' }: { ink?: string }) {
  const s = useScale();
  const st = useVoiceState();
  if (st.phase === 'ready' || st.phase === 'web') return null;
  const pct = st.total > 0 ? Math.min(99, Math.floor((st.done / st.total) * 100)) : 0;
  const label =
    st.phase === 'error' ? `Voices didn't finish. Tap to try again.${st.error ? ' (' + st.error + ')' : ''}` :
    st.phase === 'loading' ? 'Warming up the voice…' :
    st.phase === 'downloading' ? `Getting the voices ready ${pct}%` :
    'Tap to get the voices.';
  return (
    <Pressable onPress={() => { if (st.phase === 'error' || st.phase === 'missing') prepareVoices(); }} hitSlop={10}
      style={{ alignSelf: 'flex-start', maxWidth: '100%', backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999, paddingVertical: 8 * s, paddingHorizontal: 16 * s, overflow: 'hidden' }}>
      {st.phase === 'downloading' && (
        <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, backgroundColor: 'rgba(140,110,220,0.18)' }} />
      )}
      <Text style={{ fontFamily: F.round, fontSize: 16 * s, color: ink }}>🔊 {label}</Text>
    </Pressable>
  );
}
