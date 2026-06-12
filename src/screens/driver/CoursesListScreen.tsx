import React, { useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppHeader, AsyncBoundary, CourseCard, EmptyState, SyncBanner } from '@/components';
import { useCourses } from '@/hooks/useCourses';
import { CourseStatus } from '@/types';

const FILTERS: { key: 'all' | CourseStatus; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'planifie', label: 'Planifiées' },
  { key: 'en_cours', label: 'En cours' },
  { key: 'termine', label: 'Terminées' },
  { key: 'incident', label: 'Incidents' },
];

/** FE-203 — liste virtualisée (FlatList) + filtres + pull-to-refresh. */
export function CoursesListScreen({ navigation }: any) {
  const { colors, fonts, radius, space } = useTheme();
  const { courses, loading, error, refetch } = useCourses({ scope: 'mine' });
  const [filter, setFilter] = useState<'all' | CourseStatus>('all');
  const list = filter === 'all' ? courses : courses.filter((c) => c.status === filter);

  const Header = (
    <View style={{ gap: space.gap, paddingBottom: space.gap }}>
      <AppHeader title="Prestations" subtitle="Tournée du jour" />
      <SyncBanner />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
        {FILTERS.map((f) => {
          const on = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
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
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <AsyncBoundary loading={loading && courses.length === 0} error={error} onRetry={refetch}>
        <FlatList
          data={list}
          keyExtractor={(c) => c.id}
          ListHeaderComponent={Header}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 110, gap: space.gap }}
          renderItem={({ item }) => (
            <CourseCard c={item} onPress={() => navigation.navigate('PrestationDetail', { id: item.id })} />
          )}
          ListEmptyComponent={<EmptyState icon="list" title="Aucune prestation" note="Aucune prestation pour ce filtre." />}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} tintColor={colors.brand} />}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews
          windowSize={7}
        />
      </AsyncBoundary>
    </View>
  );
}
