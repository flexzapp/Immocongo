import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, Card, CourseCard, Eyebrow, Screen } from '@/components';

export function HistoryScreen({ navigation }: any) {
  const { colors } = useTheme();
  const courses = useAppStore((s) => s.courses);
  const past = courses.filter((c) => c.status === 'termine' || c.pay === 'paye');

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Historique" subtitle="Interventions passées" />
        {past.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: 28, gap: 6 }}>
            <Eyebrow>Aucune intervention</Eyebrow>
            <Body muted>Les courses terminées apparaîtront ici.</Body>
          </Card>
        ) : (
          past.map((c) => <CourseCard key={c.id} c={c} onPress={() => navigation.navigate('PrestationDetail', { id: c.id })} />)
        )}
      </Screen>
    </View>
  );
}
