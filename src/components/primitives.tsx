import React from 'react';
import {
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { BadgeMeta } from '@/types';
import {
  colorFor,
  fmtCDF,
  fmtUSD,
  initials,
  payMap,
  statusMap,
  truckStateMap,
} from '@/data/mock';
import { CourseStatus, PayStatus, TruckState } from '@/types';

/* ---------- Screen container (scroll + safe area) ---------- */
export function Screen({
  children,
  scroll = true,
  style,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, space } = useTheme();
  const insets = useSafeAreaInsets();
  const pad = { paddingHorizontal: 16, paddingBottom: insets.bottom + 90, gap: space.gap };
  if (!scroll) {
    return <View style={[{ flex: 1, backgroundColor: colors.bg }, pad, style]}>{children}</View>;
  }
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[pad, style]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

/* ---------- Card ---------- */
export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const { colors, radius, shadow } = useTheme();
  const base: ViewStyle = {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    ...shadow.sm,
  };
  return <View style={[base, style]}>{children}</View>;
}

/* ---------- Typography helpers ---------- */
export function H1({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const { colors, fonts } = useTheme();
  return (
    <Text style={[{ fontFamily: fonts.head, fontSize: 22, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 }, style]}>
      {children}
    </Text>
  );
}
export function H3({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) {
  const { colors, fonts } = useTheme();
  return <Text style={[{ fontFamily: fonts.head, fontSize: 16, fontWeight: '700', color: colors.ink }, style]}>{children}</Text>;
}
export function Body({ children, style, muted }: { children: React.ReactNode; style?: StyleProp<TextStyle>; muted?: boolean }) {
  const { colors, fonts } = useTheme();
  return <Text style={[{ fontFamily: fonts.body, fontSize: 14, color: muted ? colors.muted : colors.ink2 }, style]}>{children}</Text>;
}
export function Eyebrow({ children }: { children: React.ReactNode }) {
  const { colors, fonts } = useTheme();
  return (
    <Text style={{ fontFamily: fonts.head, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', color: colors.muted }}>
      {children}
    </Text>
  );
}

/* ---------- Badges ---------- */
function Badge({ meta, dot }: { meta: BadgeMeta; dot?: boolean }) {
  const { colors, fonts } = useTheme();
  const toneColor: Record<BadgeMeta['tone'], { fg: string; bg: string }> = {
    info: { fg: colors.info, bg: colors.infoTint },
    warn: { fg: colors.goldDeep, bg: colors.warnTint },
    ok: { fg: colors.ok, bg: colors.okTint },
    danger: { fg: colors.danger, bg: colors.dangerTint },
    neutral: { fg: colors.muted, bg: colors.line2 },
  };
  const c = toneColor[meta.tone];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      {dot && <View style={[styles.dot, { backgroundColor: c.fg }]} />}
      <Text style={{ color: c.fg, fontFamily: fonts.head, fontSize: 12, fontWeight: '700' }}>{meta.label}</Text>
    </View>
  );
}
export const StatusBadge = ({ status }: { status: CourseStatus }) => <Badge meta={statusMap[status]} dot />;
export const PayBadge = ({ pay }: { pay: PayStatus }) => <Badge meta={payMap[pay]} />;
export const TruckBadge = ({ state }: { state: TruckState }) => <Badge meta={truckStateMap[state]} dot />;

/* ---------- Money (USD + ≈ CDF) ---------- */
export function Money({ usd, size = 18, sub = true }: { usd: number; size?: number; sub?: boolean }) {
  const { colors, fonts } = useTheme();
  return (
    <View style={{ gap: 1 }}>
      <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: size, letterSpacing: -0.4, color: colors.ink }}>
        {fmtUSD(usd)}
      </Text>
      {sub && <Text style={{ fontFamily: fonts.head, fontSize: 11, color: colors.faint }}>≈ {fmtCDF(usd)}</Text>}
    </View>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ name, size = 44, square }: { name: string; size?: number; square?: boolean }) {
  const { fonts } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: square ? size * 0.28 : size / 2,
        backgroundColor: colorFor(name),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: size * 0.34 }}>{initials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
