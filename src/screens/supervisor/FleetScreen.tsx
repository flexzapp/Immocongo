import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppHeader, Body, Card, Eyebrow, Glyph, H3, Screen, TruckBadge } from '@/components';
import { trucks } from '@/data/mock';

export function FleetScreen() {
  const { colors, fonts } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Flotte" subtitle={`${trucks.length} camions`} />
        {trucks.map((t) => (
          <Card key={t.id} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: colors.brandTint, alignItems: 'center', justifyContent: 'center' }}>
                  <Glyph name="truck" size={20} color={colors.brand} />
                </View>
                <View>
                  <H3>{t.id}</H3>
                  <Body muted>{t.cap} · {t.driver}</Body>
                </View>
              </View>
              <TruckBadge state={t.state} />
            </View>
            <View style={{ height: 1, backgroundColor: colors.line2 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Stat icon="pin" label="Zone" value={t.zone} />
              <Stat icon="fuel" label="Carburant" value={`${t.fuel}%`} />
              <Stat icon="route" label="Courses" value={String(t.courses)} />
            </View>
          </Card>
        ))}
      </Screen>
    </View>
  );
}

function Stat({ icon, label, value }: { icon: any; label: string; value: string }) {
  const { colors, fonts } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 3 }}>
      <Glyph name={icon} size={16} color={colors.muted} />
      <Text style={{ fontFamily: fonts.head, fontWeight: '700', color: colors.ink }}>{value}</Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 11, color: colors.faint }}>{label}</Text>
    </View>
  );
}
