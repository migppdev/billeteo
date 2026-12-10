import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type TextProps, type ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

export const color = {
  bg: '#f5f7f4', white: '#fff', ink: '#15263b', dark: '#102744', muted: '#4f6173',
  line: '#e1e7e6', green: '#dafa9f', greenDark: '#315619', tint: '#edf2f7', softer: '#f5f8fa',
};
const fonts = { normal: 'Manrope', medium: 'ManropeMedium', bold: 'ManropeBold', heavy: 'ManropeHeavy' };
export function Copy({ weight = 'normal', style, ...props }: TextProps & { weight?: keyof typeof fonts }) {
  return <Text {...props} style={[{ color: color.ink, fontSize: 15, fontFamily: fonts[weight] }, style]} />;
}
export function Button({ label, icon: Icon, onPress, kind = 'primary', compact, disabled, style }: {
  label: string; icon?: LucideIcon; onPress: () => void; kind?: 'primary' | 'light' | 'secondary' | 'danger';
  compact?: boolean; disabled?: boolean; style?: ViewStyle;
}) {
  const tones = {
    primary: { backgroundColor: color.green, ink: '#1e351b', borderColor: color.green },
    light: { backgroundColor: color.white, ink: color.dark, borderColor: color.white },
    secondary: { backgroundColor: color.white, ink: color.dark, borderColor: color.line },
    danger: { backgroundColor: '#fcecec', ink: '#8a2327', borderColor: '#fcecec' },
  }[kind];
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, { backgroundColor: tones.backgroundColor, borderColor: tones.borderColor },
      compact && s.compact, (disabled || pressed) && { opacity: 0.65 }, style]}>
    {Icon && <Icon size={19} color={tones.ink} strokeWidth={2.2} />}
    <Copy weight="heavy" style={{ color: tones.ink, flexShrink: 1 }}>{label}</Copy>
  </Pressable>;
}
export function IconButton({ icon: Icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => [s.iconButton, pressed && { backgroundColor: color.tint }]}>
    <Icon color={color.ink} size={19} strokeWidth={2} />
  </Pressable>;
}
export function Pill({ children, green = false }: { children: ReactNode; green?: boolean }) {
  return <View style={[s.pill, { backgroundColor: green ? '#eaf7d8' : color.tint }]}>
    <Copy weight="bold" style={{ fontSize: 13, color: green ? color.greenDark : color.muted }}>{children}</Copy>
  </View>;
}
const s = StyleSheet.create({
  button: { minHeight: 49, minWidth: 48, paddingVertical: 11, paddingHorizontal: 15, borderRadius: 12, borderWidth: 1,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  compact: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 8 },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center',
    borderColor: color.line, borderWidth: 1, borderRadius: 12, backgroundColor: color.white },
  pill: { alignSelf: 'flex-start', borderRadius: 8, paddingVertical: 5, paddingHorizontal: 9 },
});
