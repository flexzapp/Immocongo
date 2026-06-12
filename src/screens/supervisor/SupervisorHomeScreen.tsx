import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppHeader, AsyncBoundary, Body, Card, Eyebrow, Money, Screen, StatTile, SyncBanner } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { reportsRepo } from '@/data/repositories';
import { fmtUSD } from '@/data/mock';

const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function BarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const { colors, fonts } = useTheme();
  const max = Math.max(...data);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 120 }}>
      {data.map((v, i) => {
        const last = i === data.length - 1;
        return (
          <View key={i} style={{ flex: 1, alignItems: 'center', gap: 7, height: '100%', justifyContent: 'flex-end' }}>
            <View
              style={{
                width: '100%',
                maxWidth: 26,
                borderRadius: 7,
                backgroundColor: last ? colors.line2 : colors.brand,
                opacity: last ? 1 : 0.35 + 0.65 * (v / max),
                height: Math.max(6, (v / max) * 92),
              }}
            />
            <Text style={{ fontFamily: fonts.head, fontSize: 11, color: colors.faint }}>{labels[i]}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function SupervisorHomeScreen() {
  const { colors, fonts } = useTheme();
  // FE-601 — KPI réels ; FE-602 — revenus par jour/zone.
  const { data: kpi, loading: lk, error: ek, refetch: rk } = useAsync(() => reportsRepo.kpi(), []);
  const { data: rev, loading: lr, error: er, refetch: rr } = useAsync(() => reportsRepo.revenue('week'), []);
  const revByDay = rev?.byDay ?? [];
  const revByZone = rev?.byZone ?? [];
  const maxZone = Math.max(1, ...revByZone.map((z) => z.usd));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Tableau de bord" subtitle="Agence Kinshasa" />
        <SyncBanner />

        <AsyncBoundary loading={(lk || lr) && !kpi} error={ek || er} onRetry={() => { rk(); rr(); }}>
        {kpi && (
        <>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <StatTile icon="money" value={fmtUSD(kpi.caJour)} label="CA du jour" tone="brand" />
          <StatTile icon="route" value={`${kpi.coursesDone}/${kpi.courses}`} label="Courses faites" tone="gold" />
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <StatTile icon="truck" value={`${kpi.trucksActive}/${kpi.trucksTotal}`} label="Camions actifs" tone="ok" />
          <StatTile icon="alert" value={kpi.incidents} label="Incidents" tone="danger" />
        </View>

        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Eyebrow>Revenus de la semaine</Eyebrow>
            <Money usd={kpi.caSem} size={18} sub={false} />
          </View>
          <BarChart data={revByDay} labels={DAYS} />
        </Card>

        <Card style={{ gap: 12 }}>
          <Eyebrow>Revenus par zone</Eyebrow>
          {revByZone.map((z) => (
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
        </>
        )}
        </AsyncBoundary>
      </Screen>
    </View>
  );
}
