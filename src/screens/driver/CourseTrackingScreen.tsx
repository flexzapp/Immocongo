import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, Card, Eyebrow, Glyph, H3, Screen } from '@/components';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CourseTracking'>;

/**
 * Placeholder carte. En production : react-native-maps (Google Maps Android)
 * + expo-location en tâche de fond pour le suivi GPS pendant la course.
 */
function MapPlaceholder() {
  const { colors, radius } = useTheme();
  return (
    <View style={{ height: 220, borderRadius: radius.md, backgroundColor: colors.brandTint, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ position: 'absolute', left: 12, top: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger }} />
        <Text style={{ fontFamily: useTheme().fonts.head, fontSize: 12, fontWeight: '700', color: colors.ink }}>Suivi GPS en direct</Text>
      </View>
      <Glyph name="map" size={40} color={colors.brand} />
    </View>
  );
}

export function CourseTrackingScreen({ route, navigation }: Props) {
  const { colors, fonts, radius } = useTheme();
  const c = useAppStore((s) => s.courses.find((x) => x.id === route.params.id));
  const updateCourse = useAppStore((s) => s.updateCourse);
  if (!c) return null;

  const running = c.status === 'en_cours';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Suivi de course" subtitle={c.client} onBack={() => navigation.goBack()} />
        <MapPlaceholder />

        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View>
              <Eyebrow>Course en cours</Eyebrow>
              <H3>{c.coursesDone + (running ? 1 : 0)}/{c.coursesTotal}</H3>
            </View>
            <View>
              <Eyebrow>Capacité</Eyebrow>
              <H3>{c.capacity}</H3>
            </View>
          </View>
          <Body muted>{c.zone} · {c.address}</Body>
        </Card>

        {running ? (
          <Pressable
            onPress={() => updateCourse(c.id, { status: 'termine', coursesDone: Math.min(c.coursesTotal, c.coursesDone + 1) })}
            style={({ pressed }) => ({ backgroundColor: colors.ok, height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}
          >
            <Glyph name="stop" size={18} color="#fff" />
            <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>Clôturer la course</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => updateCourse(c.id, { status: 'en_cours' })}
            style={({ pressed }) => ({ backgroundColor: colors.gold, height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}
          >
            <Glyph name="play" size={18} color={colors.brandDeep} />
            <Text style={{ color: colors.brandDeep, fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>Démarrer la course</Text>
          </Pressable>
        )}

        <Pressable
          onPress={() => updateCourse(c.id, { status: 'incident', incident: 'Incident signalé par le conducteur.' })}
          style={({ pressed }) => ({ height: 50, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderColor: colors.danger, opacity: pressed ? 0.9 : 1 })}
        >
          <Glyph name="flag" size={18} color={colors.danger} />
          <Text style={{ color: colors.danger, fontFamily: fonts.head, fontWeight: '700', fontSize: 15 }}>Signaler un incident</Text>
        </Pressable>
      </Screen>
    </View>
  );
}
