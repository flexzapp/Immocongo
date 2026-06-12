import React from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Avatar, Body, Card, Eyebrow, Glyph, H3, Screen } from '@/components';
import { driver } from '@/data/mock';
import { Density } from '@/theme/tokens';

const DENSITIES: Density[] = ['compact', 'regular', 'comfy'];

export function AccountScreen() {
  const { colors, fonts, radius } = useTheme();
  const { role, setRole, dark, setDark, density, setDensity, logout } = useAppStore();

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Compte" />

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Avatar name={driver.name} size={56} />
          <View style={{ flex: 1 }}>
            <H3>{driver.name}</H3>
            <Body muted>Camion {driver.truck} · {driver.zone}</Body>
          </View>
        </Card>

        {/* Bascule de rôle (démo) */}
        <Card style={{ gap: 10 }}>
          <Eyebrow>Rôle (démo)</Eyebrow>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['driver', 'supervisor'] as const).map((r) => {
              const on = role === r;
              return (
                <Pressable
                  key={r}
                  onPress={() => setRole(r)}
                  style={{ flex: 1, height: 44, borderRadius: radius.sm + 2, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.brand : colors.surface2, borderWidth: 1, borderColor: on ? colors.brand : colors.line }}
                >
                  <Text style={{ fontFamily: fonts.head, fontWeight: '700', color: on ? '#fff' : colors.ink2 }}>{r === 'driver' ? 'Conducteur' : 'Superviseur'}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Affichage */}
        <Card style={{ gap: 14 }}>
          <Eyebrow>Affichage</Eyebrow>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Body>Mode sombre</Body>
            <Switch value={dark} onValueChange={setDark} trackColor={{ true: colors.brand }} />
          </View>
          <View style={{ gap: 8 }}>
            <Body>Densité</Body>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {DENSITIES.map((d) => {
                const on = density === d;
                return (
                  <Pressable key={d} onPress={() => setDensity(d)} style={{ flex: 1, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.brandTint : colors.surface2, borderWidth: 1, borderColor: on ? colors.brand : colors.line }}>
                    <Text style={{ fontFamily: fonts.head, fontWeight: '600', fontSize: 13, color: on ? colors.brand : colors.muted }}>{d}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Card>

        <Pressable
          onPress={logout}
          style={({ pressed }) => ({ height: 52, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderColor: colors.danger, opacity: pressed ? 0.9 : 1 })}
        >
          <Glyph name="logout" size={18} color={colors.danger} />
          <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 15, color: colors.danger }}>Se déconnecter</Text>
        </Pressable>
      </Screen>
    </View>
  );
}
