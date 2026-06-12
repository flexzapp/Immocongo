import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, CourseCard, Screen, SyncBanner } from '@/components';
import { CourseStatus } from '@/types';

const FILTERS: { key: 'all' | CourseStatus; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'planifie', label: 'Planifiées' },
  { key: 'en_cours', label: 'En cours' },
  { key: 'termine', label: 'Terminées' },
  { key: 'incident', label: 'Incidents' },
];

export function CoursesListScreen({ navigation }: any) {
  const { colors, fonts, radius } = useTheme();
  const courses = useAppStore((s) => s.courses);
  const [filter, setFilter] = useState<'all' | CourseStatus>('all');
  const list = filter === 'all' ? courses : courses.filter((c) => c.status === filter);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Prestations" subtitle="Tournée du jour" />
        <SyncBanner />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
          {FILTERS.map((f) => {
            const on = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: radius.pill,
                  backgroundColor: on ? colors.brand : colors.surface,
                  borderWidth: 1,
                  borderColor: on ? colors.brand : colors.line,
                }}
              >
                <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 13, color: on ? '#fff' : colors.ink2 }}>{f.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {list.map((c) => (
          <CourseCard key={c.id} c={c} onPress={() => navigation.navigate('PrestationDetail', { id: c.id })} />
        ))}
      </Screen>
    </View>
  );
}
