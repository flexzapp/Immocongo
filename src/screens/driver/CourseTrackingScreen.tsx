import React, { useState } from 'react';
import { Image, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, Card, Eyebrow, Glyph, H3, Screen } from '@/components';
import { endpoints } from '@/api/endpoints';
import { capturePosition } from '@/location/capture';
import { pickPhoto, compressAndUpload, type LocalPhoto } from '@/media/upload';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CourseTracking'>;

const INCIDENT_TYPES = ['Accès bloqué', 'Fosse introuvable', 'Client absent', 'Panne véhicule', 'Autre'];

/**
 * Placeholder carte. En production : react-native-maps + watchPosition
 * (src/location/capture.ts) pour la trace GPS pendant `en_cours`.
 */
function MapPlaceholder({ running }: { running: boolean }) {
  const { colors, radius, fonts } = useTheme();
  return (
    <View style={{ height: 220, borderRadius: radius.md, backgroundColor: colors.brandTint, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ position: 'absolute', left: 12, top: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.surface, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: running ? colors.danger : colors.faint }} />
        <Text style={{ fontFamily: fonts.head, fontSize: 12, fontWeight: '700', color: colors.ink }}>{running ? 'Suivi GPS en direct' : 'Suivi GPS en pause'}</Text>
      </View>
      <Glyph name="map" size={40} color={colors.brand} />
    </View>
  );
}

export function CourseTrackingScreen({ route, navigation }: Props) {
  const { colors, fonts, radius } = useTheme();
  const c = useAppStore((s) => s.courses.find((x) => x.id === route.params.id));
  const mutateCourse = useAppStore((s) => s.mutateCourse);

  const [volumeModal, setVolumeModal] = useState(false);
  const [volume, setVolume] = useState('');
  const [incidentModal, setIncidentModal] = useState(false);
  const [incidentType, setIncidentType] = useState(INCIDENT_TYPES[0]);
  const [incidentNote, setIncidentNote] = useState('');
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  const [busy, setBusy] = useState(false);

  if (!c) return null;
  const running = c.status === 'en_cours';

  // FE-401 — démarrer + capture position, via l'outbox.
  async function start() {
    setBusy(true);
    const pos = await capturePosition();
    await mutateCourse(c!.id, { status: 'en_cours' }, {
      op: 'course.start',
      endpoint: endpoints.courses.start(c!.id),
      payload: { position: pos },
    });
    setBusy(false);
  }

  // FE-402 — clôturer avec volume + position.
  async function complete() {
    setBusy(true);
    const pos = await capturePosition();
    await mutateCourse(
      c!.id,
      { status: 'termine', coursesDone: Math.min(c!.coursesTotal, c!.coursesDone + 1) },
      {
        op: 'course.complete',
        endpoint: endpoints.courses.complete(c!.id),
        payload: { volume: parseFloat(volume) || null, position: pos },
      },
    );
    setBusy(false);
    setVolumeModal(false);
    setVolume('');
  }

  // FE-405/406 — signaler un incident (type + note + photo) via l'outbox.
  async function reportIncident() {
    setBusy(true);
    let photoUrl: string | null = null;
    if (photo) photoUrl = await compressAndUpload(photo);
    const note = `${incidentType}${incidentNote ? ' — ' + incidentNote : ''}`;
    await mutateCourse(c!.id, { status: 'incident', incident: note }, {
      op: 'course.incident',
      endpoint: endpoints.courses.incidents(c!.id),
      payload: { type: incidentType, note: incidentNote, photoUrl },
    });
    setBusy(false);
    setIncidentModal(false);
    setIncidentNote('');
    setPhoto(null);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Suivi de course" subtitle={c.client} onBack={() => navigation.goBack()} />
        <MapPlaceholder running={running} />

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
            onPress={() => setVolumeModal(true)}
            disabled={busy}
            style={({ pressed }) => ({ backgroundColor: colors.ok, height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed || busy ? 0.9 : 1 })}
          >
            <Glyph name="stop" size={18} color="#fff" />
            <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>Clôturer la course</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={start}
            disabled={busy}
            style={({ pressed }) => ({ backgroundColor: colors.gold, height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed || busy ? 0.9 : 1 })}
          >
            <Glyph name="play" size={18} color={colors.brandDeep} />
            <Text style={{ color: colors.brandDeep, fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>Démarrer la course</Text>
          </Pressable>
        )}

        <Pressable
          onPress={() => setIncidentModal(true)}
          style={({ pressed }) => ({ height: 50, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderColor: colors.danger, opacity: pressed ? 0.9 : 1 })}
        >
          <Glyph name="flag" size={18} color={colors.danger} />
          <Text style={{ color: colors.danger, fontFamily: fonts.head, fontWeight: '700', fontSize: 15 }}>Signaler un incident</Text>
        </Pressable>
      </Screen>

      {/* FE-402 — saisie du volume à la clôture */}
      <BottomSheet visible={volumeModal} onClose={() => setVolumeModal(false)} title="Clôturer la course">
        <Body muted>Volume vidangé pour cette course (m³).</Body>
        <TextInput
          value={volume}
          onChangeText={setVolume}
          keyboardType="numeric"
          placeholder="4"
          placeholderTextColor={colors.faint}
          style={{ borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.sm + 2, paddingHorizontal: 14, height: 50, fontFamily: fonts.body, fontSize: 16, color: colors.ink }}
        />
        <Pressable onPress={complete} disabled={busy} style={({ pressed }) => ({ backgroundColor: colors.ok, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', opacity: pressed || busy ? 0.9 : 1 })}>
          <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 15 }}>Confirmer la clôture</Text>
        </Pressable>
      </BottomSheet>

      {/* FE-405 — formulaire incident */}
      <BottomSheet visible={incidentModal} onClose={() => setIncidentModal(false)} title="Signaler un incident">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {INCIDENT_TYPES.map((t) => {
            const on = t === incidentType;
            return (
              <Pressable key={t} onPress={() => setIncidentType(t)} style={{ paddingHorizontal: 12, height: 38, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1.5, borderColor: on ? colors.danger : colors.line, backgroundColor: on ? colors.dangerTint : colors.surface }}>
                <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 12, color: on ? colors.danger : colors.ink2 }}>{t}</Text>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          value={incidentNote}
          onChangeText={setIncidentNote}
          placeholder="Détails (optionnel)…"
          placeholderTextColor={colors.faint}
          multiline
          style={{ borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.sm + 2, padding: 12, minHeight: 70, fontFamily: fonts.body, fontSize: 15, color: colors.ink, textAlignVertical: 'top' }}
        />
        {photo ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Image source={{ uri: photo.uri }} style={{ width: 60, height: 60, borderRadius: radius.sm }} />
            <Pressable onPress={() => setPhoto(null)}><Text style={{ color: colors.danger, fontFamily: fonts.head, fontWeight: '700' }}>Retirer</Text></Pressable>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <SheetBtn icon="eye" label="Galerie" onPress={async () => setPhoto(await pickPhoto(false))} />
            <SheetBtn icon="flag" label="Photo" onPress={async () => setPhoto(await pickPhoto(true))} />
          </View>
        )}
        <Pressable onPress={reportIncident} disabled={busy} style={({ pressed }) => ({ backgroundColor: colors.danger, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', opacity: pressed || busy ? 0.9 : 1 })}>
          <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 15 }}>Envoyer le signalement</Text>
        </Pressable>
      </BottomSheet>
    </View>
  );
}

function SheetBtn({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  const { colors, fonts, radius } = useTheme();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flex: 1, height: 48, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}>
      <Glyph name={icon} size={18} color={colors.ink} />
      <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 14, color: colors.ink }}>{label}</Text>
    </Pressable>
  );
}

function BottomSheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const { colors, fonts, radius } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
        <Pressable onPress={(e) => e.stopPropagation()} style={{ backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 20, paddingBottom: 34, gap: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.head, fontWeight: '800', fontSize: 18, color: colors.ink }}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={8}><Glyph name="x" size={22} color={colors.muted} /></Pressable>
          </View>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
