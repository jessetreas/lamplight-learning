import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { update, useProgress } from '../store';
import { useScale } from './Kit';

const PIN = '1234';

/** A tiny lock in the corner. PIN 1234 turns developer mode on (every level open, a skip button in each game). */
export default function DevLock() {
  const s = useScale();
  const dev = useProgress().dev;
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);
  const press = (d: string) => {
    const c = (code + d).slice(0, 4);
    setBad(false);
    if (c.length < 4) { setCode(c); return; }
    if (c === PIN) { update(p => ({ ...p, dev: true })); setOpen(false); setCode(''); }
    else { setBad(true); setCode(''); }
  };
  const key = (label: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={({ pressed }) => ({ width: 92 * s, height: 72 * s, borderRadius: 16 * s, backgroundColor: pressed ? '#d9cfe6' : '#f1ecf6', alignItems: 'center', justifyContent: 'center' })}>
      <Text style={{ fontSize: 30 * s, fontWeight: '700', color: '#3b2a4d' }}>{label}</Text>
    </Pressable>
  );
  return (
    <>
      <Pressable onPress={() => dev ? update(p => ({ ...p, dev: false })) : (setCode(''), setBad(false), setOpen(true))} hitSlop={12}
        style={{ position: 'absolute', right: 14 * s, top: 92 * s, opacity: dev ? 0.9 : 0.35, backgroundColor: dev ? 'rgba(40,20,60,0.75)' : 'transparent', borderRadius: 10 * s, paddingHorizontal: 6 * s, paddingVertical: 2 * s }}>
        <Text style={{ fontSize: 16 * s, color: dev ? '#fff' : '#5b3b70', fontWeight: '700' }}>{dev ? 'DEV ON' : '🔒'}</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} supportedOrientations={['landscape', 'landscape-left', 'landscape-right']}>
        <Pressable onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' }}>
          <Pressable onPress={() => {}} style={{ backgroundColor: '#fff', borderRadius: 24 * s, padding: 22 * s, alignItems: 'center' }}>
            <Text style={{ fontSize: 22 * s, fontWeight: '700', color: '#3b2a4d' }}>Developer mode</Text>
            <Text style={{ fontSize: 34 * s, letterSpacing: 14 * s, marginVertical: 10 * s, color: bad ? '#d0306a' : '#3b2a4d' }}>{bad ? 'Wrong' : '●●●●'.slice(0, code.length).padEnd(4, '○')}</Text>
            {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['×', '0', '⌫']].map(row => (
              <View key={row.join()} style={{ flexDirection: 'row', gap: 10 * s, marginTop: 10 * s }}>
                {row.map(k => key(k, () => k === '×' ? setOpen(false) : k === '⌫' ? setCode(c => c.slice(0, -1)) : press(k)))}
              </View>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
