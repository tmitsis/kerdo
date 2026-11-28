import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, Text, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/useTheme';

/** The base of every screen: background colour + space for the notch. */
export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top + 12, paddingHorizontal: 20 }, style]}>
      {children}
    </View>
  );
}

/** Rounded card. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return <View style={[{ backgroundColor: c.card, borderRadius: 20, padding: 16 }, style]}>{children}</View>;
}

/** Big button. kind: 'primary' (orange), 'secondary' (card colour), 'profit' (green). */
export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'profit';
  disabled?: boolean;
}) {
  const c = useTheme();
  const bg = { primary: c.accent, secondary: c.cardHigh, profit: '#15803D' }[kind];
  const fg = kind === 'secondary' ? c.text : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        height: 56,
        borderRadius: 28,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
      })}
    >
      <Text style={{ color: fg, fontSize: 17, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

/** Small pill for choices. When selected it changes colour. */
export function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        height: 40,
        paddingHorizontal: 16,
        borderRadius: 20,
        justifyContent: 'center',
        backgroundColor: selected ? c.text : c.card,
      }}
    >
      <Text style={{ color: selected ? c.bg : c.text, fontSize: 14, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

/** Header with a round back button and a title. */
export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Πίσω"
        onPress={() => router.back()}
        style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}
      >
        <Ionicons name="chevron-back" size={22} color={c.text} />
      </Pressable>
      <View>
        <Text style={{ color: c.text, fontSize: 20, fontWeight: '800' }}>{title}</Text>
        {subtitle ? <Text style={{ color: c.muted, fontSize: 13 }}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

/** Field with a label. big = large centred amount, as in the designs. */
export function Field({ label, big, ...rest }: TextInputProps & { label: string; big?: boolean }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.muted, fontSize: 13 }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.muted}
        style={{
          backgroundColor: c.card,
          color: c.text,
          borderRadius: 16,
          paddingHorizontal: 16,
          height: big ? 72 : 52,
          fontSize: big ? 34 : 17,
          fontWeight: big ? '800' : '600',
          textAlign: big ? 'center' : 'left',
        }}
        {...rest}
      />
    </View>
  );
}