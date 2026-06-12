import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useTheme } from '@/theme';
import { AsyncBoundary, Avatar, Body, Card, CourseCard, Eyebrow, Glyph, H3, Screen, SyncBanner } from '@/components';
import { useCourses } from '@/hooks/useCourses';
import { driver, fmtCDF, fmtUSD } from '@/data/mock';
import { DriverTabsParamList, RootStackParamList } from '@/navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<DriverTabsParamList, 'Accueil'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function DriverHomeScreen({ navigation }: Props) {
  const { colors, fonts, radius } = useTheme();
  // FE-202 — accueil branché sur le repository (scope=mine), via le store.
  const { courses, loading, error, refetch } = useCourses({ scope: 'mine' });
  const next = courses.find((c) => c.status === 'en_cours') ?? courses.find((c) => c.status === 'planifie');
  const caJour = courses.reduce((sum, c) => sum + (c.pay !== 'paye' ? c.usd : 0), 0);
  const done = courses.filter((c) => c.status === 'termine').length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <SyncBanner />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Eyebrow>Jeudi 5 juin · Tournée {driver.zone}</Eyebrow>
            <Text style={{ fontFamily: fonts.head, fontWeight: '800', fontSize: 24, color: colors.ink }}>Bonjour, Jean-Pierre</Text>
          </View>
          <Avatar name={driver.name} size={48} />
        </View>

        {/* Carte camion + CA du jour */}
        <View style={{ backgroundColor: colors.brand, borderRadius: radius.lg, padding: 18, gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Glyph name="truck" size={18} color="#fff" />
              <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700' }}>{driver.truck} · {driver.cap}</Text>
            </View>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
              <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 12 }}>{courses.length} prestations</Text>
            </View>
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontFamily: fonts.body, fontSize: 13, marginTop: 6 }}>À encaisser aujourd'hui</Text>
          <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '800', fontSize: 34, letterSpacing: -1 }}>{fmtUSD(caJour)}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: 'rgba(255,255,255,0.7)', fontFamily: fonts.head, fontSize: 13 }}>≈ {fmtCDF(caJour)}</Text>
            <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 13 }}>{done}/{courses.length} terminées</Text>
          </View>
        </View>

        <AsyncBoundary
          loading={loading}
          error={error}
          onRetry={refetch}
          isEmpty={courses.length === 0}
        >
        {/* Prochaine intervention */}
        {next && (
          <View style={{ gap: 8 }}>
            <Eyebrow>Prochaine intervention</Eyebrow>
            <Card style={{ gap: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <H3 style={{ flex: 1 }}>{next.client}</H3>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Glyph name="pin" size={14} color={colors.faint} />
                <Body muted>{next.address}</Body>
              </View>
              <Pressable
                onPress={() => navigation.navigate('CourseTracking', { id: next.id })}
                style={({ pressed }) => ({
                  backgroundColor: colors.gold,
                  borderRadius: radius.md,
                  height: 50,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  opacity: pressed ? 0.9 : 1,
                })}
              >
                <Glyph name="play" size={18} color={colors.brandDeep} />
                <Text style={{ color: colors.brandDeep, fontFamily: fonts.head, fontWeight: '700', fontSize: 15 }}>
                  {next.status === 'en_cours' ? 'Reprendre la course' : 'Démarrer la course'}
                </Text>
              </Pressable>
            </Card>
          </View>
        )}

        {/* Toutes les prestations */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <Eyebrow>Toutes les prestations</Eyebrow>
          <Pressable onPress={() => navigation.navigate('Prestations')}>
            <Text style={{ color: colors.brand, fontFamily: fonts.head, fontWeight: '700', fontSize: 13 }}>Voir tout ›</Text>
          </Pressable>
        </View>

        {courses.slice(0, 3).map((c) => (
          <CourseCard key={c.id} c={c} onPress={() => navigation.navigate('PrestationDetail', { id: c.id })} />
        ))}
        </AsyncBoundary>
      </Screen>
    </View>
  );
}
