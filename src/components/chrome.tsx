import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { Glyph } from './Icon';
import { Body, Eyebrow, H1 } from './primitives';

/* ---------- Logo ---------- */
export function Logo({ size = 40, light }: { size?: number; light?: boolean }) {
  const { colors, fonts } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.3,
          backgroundColor: colors.brand,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Glyph name="drop" size={size * 0.5} color="#fff" />
        <View
          style={{
            position: 'absolute',
            right: -2,
            bottom: -2,
            width: size * 0.34,
            height: size * 0.34,
            backgroundColor: colors.gold,
            borderRadius: size * 0.17,
            borderWidth: 2,
            borderColor: light ? colors.brand : colors.surface,
          }}
        />
      </View>
      <View>
        <Text style={{ fontFamily: fonts.head, fontWeight: '800', fontSize: size * 0.46, letterSpacing: -0.5, color: light ? '#fff' : colors.ink }}>
          Immo<Text style={{ color: colors.gold }}>Congo</Text>
        </Text>
        <Text
          style={{
            fontSize: size * 0.22,
            fontWeight: '600',
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            color: light ? 'rgba(255,255,255,0.7)' : colors.muted,
          }}
        >
          Assainissement
        </Text>
      </View>
    </View>
  );
}

/* ---------- App header ---------- */
export function AppHeader({
  title,
  subtitle,
  onBack,
  right,
  accent,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  accent?: boolean;
}) {
  const { colors, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 6, paddingBottom: 10 }}>
      {onBack && (
        <Pressable
          onPress={onBack}
          accessibilityLabel="Retour"
          hitSlop={8}
          style={{
            width: 42,
            height: 42,
            borderRadius: radius.sm + 2,
            backgroundColor: colors.surface,
            borderWidth: 1.5,
            borderColor: colors.line,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Glyph name="arrowL" size={21} color={colors.ink} />
        </Pressable>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        {subtitle ? <Eyebrow>{subtitle}</Eyebrow> : null}
        <H1 style={accent ? { color: colors.brand } : undefined}>{title}</H1>
      </View>
      {right}
    </View>
  );
}

/* ---------- Sync pill (par carte) ---------- */
export function SyncPill({ synced }: { synced: boolean }) {
  const { colors, fonts } = useTheme();
  const c = synced ? colors.ok : colors.goldDeep;
  const bg = synced ? colors.okTint : colors.warnTint;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: bg }}>
      <Glyph name={synced ? 'cloudCheck' : 'clock'} size={13} color={c} strokeWidth={2.1} />
      <Text style={{ color: c, fontFamily: fonts.head, fontSize: 11, fontWeight: '700' }}>{synced ? 'Synchro' : 'En attente'}</Text>
    </View>
  );
}

/* ---------- Sync banner (état global réseau) ---------- */
export function SyncBanner() {
  const { colors, fonts } = useTheme();
  const { online, pending, syncing, sync } = useAppStore();

  let bg = colors.okTint;
  let fg = colors.ok;
  let icon: 'cloudCheck' | 'cloud' | 'wifiOff' | 'sync' = 'cloudCheck';
  let label = 'Tout est synchronisé';

  if (!online) {
    bg = colors.dangerTint;
    fg = colors.danger;
    icon = 'wifiOff';
    label = 'Mode hors-ligne';
  } else if (pending > 0) {
    bg = colors.warnTint;
    fg = colors.goldDeep;
    icon = syncing ? 'sync' : 'cloud';
    label = syncing ? 'Synchronisation…' : `${pending} action${pending > 1 ? 's' : ''} à synchroniser`;
  }

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: bg,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 12,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Glyph name={icon} size={16} color={fg} strokeWidth={2.1} />
        <Text style={{ color: fg, fontFamily: fonts.body, fontWeight: '600', fontSize: 13 }}>{label}</Text>
      </View>
      {online && pending > 0 && !syncing && (
        <Pressable onPress={sync} hitSlop={6}>
          <Text style={{ color: fg, fontFamily: fonts.head, fontWeight: '700', fontSize: 13 }}>Synchroniser</Text>
        </Pressable>
      )}
      {!online && (
        <Text style={{ color: fg, fontFamily: fonts.head, fontWeight: '700', fontSize: 13 }}>{pending} en attente</Text>
      )}
    </View>
  );
}

/* ---------- Stat tile ---------- */
export function StatTile({
  icon,
  value,
  label,
  tone = 'brand',
}: {
  icon: Parameters<typeof Glyph>[0]['name'];
  value: string | number;
  label: string;
  tone?: 'brand' | 'gold' | 'ok' | 'danger';
}) {
  const { colors, radius, fonts } = useTheme();
  const map = {
    brand: { fg: colors.brand, bg: colors.brandTint },
    gold: { fg: colors.goldDeep, bg: colors.warnTint },
    ok: { fg: colors.ok, bg: colors.okTint },
    danger: { fg: colors.danger, bg: colors.dangerTint },
  } as const;
  const c = map[tone];
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.line,
        padding: 14,
        gap: 8,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.head, fontWeight: '800', fontSize: 22, color: colors.ink }}>{value}</Text>
        <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Glyph name={icon} size={18} color={c.fg} strokeWidth={2.1} />
        </View>
      </View>
      <Body muted style={{ fontSize: 12 }}>
        {label}
      </Body>
    </View>
  );
}
