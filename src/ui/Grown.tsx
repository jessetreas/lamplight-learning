// Calm, readable building blocks for the parent screens (setup, plan, reports, settings).
// Kid screens use the big bubbly buttons; parent screens use these.
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { F } from './theme';
import { useScale } from './Kit';

export const G = { ink: '#2b2140', soft: '#6b6282', line: '#e7e1f2', brand: '#6c4fd8', brandDeep: '#4f36b0', bg: 'rgba(255,255,255,0.97)', pick: '#f1ecff', ok: '#1f9d6b' };

export function Sheet({ children, width = 860, scroll = true, style }: { children: React.ReactNode; width?: number; scroll?: boolean; style?: ViewStyle }) {
  const s = useScale();
  const inner = <View style={{ padding: 40 * s, gap: 18 * s }}>{children}</View>;
  return (
    <View style={[{ alignSelf: 'center', width: width * s, maxHeight: '100%', backgroundColor: G.bg, borderRadius: 34 * s, shadowColor: '#2b1b55', shadowOpacity: 0.22, shadowRadius: 24, shadowOffset: { width: 0, height: 12 } }, style]}>
      <ScrollView showsVerticalScrollIndicator={false} scrollEnabled={scroll} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive" contentContainerStyle={{ flexGrow: 1 }}>{inner}</ScrollView>
    </View>
  );
}
export function H({ children, size = 1 }: { children: React.ReactNode; size?: 1 | 2 }) {
  const s = useScale();
  return <Text style={{ fontFamily: F.bubble, fontSize: (size === 1 ? 40 : 28) * s, color: G.ink }}>{children}</Text>;
}
export function P({ children, soft, center }: { children: React.ReactNode; soft?: boolean; center?: boolean }) {
  const s = useScale();
  return <Text style={{ fontSize: 21 * s, lineHeight: 30 * s, color: soft ? G.soft : G.ink, textAlign: center ? 'center' : 'left' }}>{children}</Text>;
}
export function Option({ title, detail, selected, onPress, left, right, compact }: {
  title: string; detail?: string; selected?: boolean; onPress: () => void; left?: React.ReactNode; right?: React.ReactNode; compact?: boolean;
}) {
  const s = useScale();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{
      flexDirection: 'row', alignItems: 'center', gap: 16 * s, padding: (compact ? 14 : 20) * s, borderRadius: 22 * s,
      borderWidth: 3 * s, borderColor: selected ? G.brand : G.line, backgroundColor: selected ? G.pick : '#fff', opacity: pressed ? 0.85 : 1,
    }]}>
      {left}
      <View style={{ flex: 1, gap: 4 * s }}>
        <Text style={{ fontFamily: F.round, fontSize: 24 * s, color: G.ink }}>{title}</Text>
        {!!detail && <Text style={{ fontSize: 18 * s, lineHeight: 25 * s, color: G.soft }}>{detail}</Text>}
      </View>
      {right ?? <View style={{ width: 32 * s, height: 32 * s, borderRadius: 16 * s, borderWidth: 3 * s, borderColor: selected ? G.brand : G.line, backgroundColor: selected ? G.brand : '#fff', alignItems: 'center', justifyContent: 'center' }}>
        {selected && <Text style={{ color: '#fff', fontSize: 18 * s, fontWeight: '800' }}>✓</Text>}
      </View>}
    </Pressable>
  );
}
export function Btn({ title, onPress, kind = 'primary', disabled, small }: { title: string; onPress: () => void; kind?: 'primary' | 'quiet' | 'danger'; disabled?: boolean; small?: boolean }) {
  const s = useScale();
  const bg = kind === 'primary' ? G.brand : kind === 'danger' ? '#fff' : '#fff';
  const fg = kind === 'primary' ? '#fff' : kind === 'danger' ? '#c0392b' : G.brand;
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => ({
      paddingVertical: (small ? 12 : 18) * s, paddingHorizontal: (small ? 22 : 34) * s, borderRadius: 999, backgroundColor: bg,
      borderWidth: kind === 'primary' ? 0 : 3 * s, borderColor: kind === 'danger' ? '#f0c4bf' : G.line, opacity: disabled ? 0.4 : pressed ? 0.85 : 1, alignItems: 'center',
    })}>
      <Text style={{ fontFamily: F.round, fontSize: (small ? 19 : 23) * s, color: fg }}>{title}</Text>
    </Pressable>
  );
}
export function Field({ value, onChange, placeholder, keyboard, autoFocus, onSubmit }: {
  value: string; onChange: (t: string) => void; placeholder?: string; keyboard?: 'default' | 'number-pad' | 'email-address' | 'phone-pad'; autoFocus?: boolean; onSubmit?: () => void;
}) {
  const s = useScale();
  return (
    <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor="#aaa2bd" keyboardType={keyboard} autoFocus={autoFocus}
      autoCapitalize={keyboard === 'email-address' ? 'none' : 'words'} autoCorrect={false} onSubmitEditing={onSubmit} returnKeyType="done"
      style={{ fontSize: 26 * s, paddingVertical: 16 * s, paddingHorizontal: 22 * s, borderRadius: 18 * s, borderWidth: 3 * s, borderColor: G.line, backgroundColor: '#fff', color: G.ink }} />
  );
}
export function Row({ children, gap = 14, wrap, style }: { children: React.ReactNode; gap?: number; wrap?: boolean; style?: ViewStyle }) {
  const s = useScale();
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: gap * s, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const s = useScale();
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 12 * s, paddingHorizontal: 22 * s, borderRadius: 999, borderWidth: 3 * s, borderColor: selected ? G.brand : G.line, backgroundColor: selected ? G.brand : '#fff' }}>
      <Text style={{ fontFamily: F.round, fontSize: 20 * s, color: selected ? '#fff' : G.ink }}>{label}</Text>
    </Pressable>
  );
}
export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const s = useScale();
  return (
    <Pressable onPress={() => onChange(!on)} hitSlop={10} style={{ width: 68 * s, height: 40 * s, borderRadius: 20 * s, backgroundColor: on ? G.ok : '#d9d3e6', padding: 4 * s, alignItems: on ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 32 * s, height: 32 * s, borderRadius: 16 * s, backgroundColor: '#fff' }} />
    </Pressable>
  );
}
export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (v: number) => void; label?: string }) {
  const s = useScale();
  const b = (t: string, v: number) => (
    <Pressable onPress={() => onChange(Math.max(min, Math.min(max, v)))} style={{ width: 54 * s, height: 54 * s, borderRadius: 27 * s, borderWidth: 3 * s, borderColor: G.line, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 30 * s, color: G.brand, fontWeight: '700' }}>{t}</Text>
    </Pressable>
  );
  return <Row>{b('−', value - 1)}<Text style={{ fontFamily: F.round, fontSize: 26 * s, color: G.ink, minWidth: 130 * s, textAlign: 'center' }}>{label ?? value}</Text>{b('+', value + 1)}</Row>;
}
export const gs = StyleSheet.create({ divider: { height: 2, backgroundColor: G.line } });
