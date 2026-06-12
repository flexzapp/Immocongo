import React, { useState } from 'react';
import { Linking, Pressable, Share, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppHeader, AsyncBoundary, Body, Card, Eyebrow, Glyph, Money, Screen } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { reportsRepo } from '@/data/repositories';
import { api } from '@/api/client';
import { endpoints } from '@/api/endpoints';
import { env } from '@/config/env';
import { fmtUSD } from '@/data/mock';

type Period = 'day' | 'week' | 'month';
const PERIODS: { key: Period; label: string }[] = [
  { key: 'day', label: 'Jour' },
  { key: 'week', label: 'Semaine' },
  { key: 'month', label: 'Mois' },
];
const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** FE-602 — rapports & graphes (revenus par jour/zone, période) + FE-604 export. */
export function ReportsScreen() {
  const { colors, fonts, radius } = useTheme();
  const [period, setPeriod] = useState<Period>('week');
  const { data, loading, error, refetch } = useAsync(() => reportsRepo.revenue(period), [period]);
  const byDay = data?.byDay ?? [];
  const byZone = data?.byZone ?? [];
  const maxDay = Math.max(1, ...byDay);
  const maxZone = Math.max(1, ...byZone.map((z) => z.usd));
  const total = byZone.reduce((s, z) => s + z.usd, 0);

  // FE-604 — export CSV/PDF (URL serveur), repli partage texte.
  async function exportReport() {
    try {
      const r = await api.get<{ url: string }>(`${endpoints.reports.export}?period=${period}&format=csv`);
      await Linking.openURL(r.url);
    } catch {
      if (env.useMockFallback) {
        const csv = ['zone,usd', ...byZone.map((z) => `${z.zone},${z.usd}`)].join('\n');
        await Share.share({ message: csv, title: `Rapport ImmoCongo (${period})` });
      }
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader
          title="Rapports"
          subtitle="Finance & activité"
          right={
            <Pressable onPress={exportReport} accessibilityLabel="Exporter" style={{ width: 42, height: 42, borderRadius: radius.sm + 2, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}>
              <Glyph name="download" size={20} color={colors.ink} />
            </Pressable>
          }
        />

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {PERIODS.map((p) => {
            const on = p.key === period;
            return (
              <Pressable key={p.key} onPress={() => setPeriod(p.key)} style={{ flex: 1, height: 40, borderRadius: radius.sm + 2, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.brand : colors.surface, borderWidth: 1, borderColor: on ? colors.brand : colors.line }}>
                <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 13, color: on ? '#fff' : colors.ink2 }}>{p.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <AsyncBoundary loading={loading && !data} error={error} onRetry={refetch}>
          <Card style={{ gap: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Eyebrow>Revenus par jour</Eyebrow>
              <Money usd={total} size={18} sub={false} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 120 }}>
              {byDay.map((v, i) => (
                <View key={i} style={{ flex: 1, alignItems: 'center', gap: 7, height: '100%', justifyContent: 'flex-end' }}>
                  <View style={{ width: '100%', maxWidth: 26, borderRadius: 7, backgroundColor: colors.brand, opacity: 0.35 + 0.65 * (v / maxDay), height: Math.max(6, (v / maxDay) * 92) }} />
                  <Text style={{ fontFamily: fonts.head, fontSize: 11, color: colors.faint }}>{DAY_LABELS[i] ?? i + 1}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Card style={{ gap: 12 }}>
            <Eyebrow>Revenus par zone</Eyebrow>
            {byZone.map((z) => (
              <View key={z.zone} style={{ gap: 5 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Body>{z.zone}</Body>
                  <Text style={{ fontFamily: fonts.head, fontWeight: '700', color: colors.ink }}>{fmtUSD(z.usd)}</Text>
                </View>
                <View style={{ height: 8, borderRadius: 999, backgroundColor: colors.line2, overflow: 'hidden' }}>
                  <View style={{ width: `${(z.usd / maxZone) * 100}%`, height: '100%', backgroundColor: colors.brand, borderRadius: 999 }} />
                </View>
              </View>
            ))}
          </Card>
        </AsyncBoundary>
      </Screen>
    </View>
  );
}
