import React from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, AsyncBoundary, Body, Card, Eyebrow, Glyph, Money, PayBadge, Screen, StatusBadge } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { prestationsRepo } from '@/data/repositories';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PrestationDetail'>;

function ActionButton({ icon, label, onPress, tone = 'brand' }: { icon: any; label: string; onPress?: () => void; tone?: 'brand' | 'ghost' }) {
  const { colors, fonts, radius } = useTheme();
  const primary = tone === 'brand';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        height: 50,
        borderRadius: radius.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: primary ? colors.brand : colors.surface,
        borderWidth: primary ? 0 : 1.5,
        borderColor: colors.line,
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <Glyph name={icon} size={18} color={primary ? '#fff' : colors.ink} />
      <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 14, color: primary ? '#fff' : colors.ink }}>{label}</Text>
    </Pressable>
  );
}

export function PrestationDetailScreen({ route, navigation }: Props) {
  const { colors, fonts } = useTheme();
  const { id } = route.params;
  // FE-204 — copie optimiste du store si présente, sinon fetch par id (deep-link).
  const stored = useAppStore((s) => s.courses.find((x) => x.id === id));
  const { data, loading, error, refetch } = useAsync(() => prestationsRepo.byId(id), [id]);
  const c = stored ?? data;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title={c?.client ?? 'Prestation'} subtitle={id} onBack={() => navigation.goBack()} />

        <AsyncBoundary loading={!c && loading} error={!c ? error : undefined} onRetry={refetch}>
        {c && (
        <>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StatusBadge status={c.status} />
          <PayBadge pay={c.pay} />
        </View>

        {c.incident && (
          <Card style={{ backgroundColor: colors.dangerTint, borderColor: colors.danger, gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Glyph name="alert" size={16} color={colors.danger} />
              <Text style={{ fontFamily: fonts.head, fontWeight: '700', color: colors.danger }}>Incident signalé</Text>
            </View>
            <Body>{c.incident}</Body>
          </Card>
        )}

        <Card style={{ gap: 12 }}>
          <Row icon="pin" label="Adresse" value={`${c.zone} · ${c.address}`} />
          <Row icon="layers" label="Description" value={c.desc} />
          <Row icon="truck" label="Capacité" value={c.capacity} />
          <View style={{ height: 1, backgroundColor: colors.line2 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Eyebrow>Courses</Eyebrow>
              <Text style={{ fontFamily: fonts.head, fontWeight: '800', fontSize: 20, color: colors.ink }}>
                {c.coursesDone}/{c.coursesTotal}
              </Text>
            </View>
            <Money usd={c.usd} size={22} />
          </View>
        </Card>

        {/* Contact */}
        <Card style={{ gap: 10 }}>
          <Eyebrow>Contact</Eyebrow>
          <Text style={{ fontFamily: fonts.head, fontWeight: '700', color: colors.ink }}>{c.contact}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <ActionButton icon="phone" label="Appeler" tone="ghost" onPress={() => Linking.openURL(`tel:${c.phone}`)} />
            <ActionButton icon="message" label="WhatsApp" tone="ghost" onPress={() => Linking.openURL(`https://wa.me/${c.phone.replace(/\D/g, '')}`)} />
          </View>
        </Card>

        {/* Actions principales */}
        <View style={{ gap: 10 }}>
          <ActionButton icon="play" label="Suivre la course" onPress={() => navigation.navigate('CourseTracking', { id: c.id })} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <ActionButton icon="wallet" label="Paiement Flexpaie" tone="ghost" onPress={() => navigation.navigate('Payment', { id: c.id })} />
            <ActionButton icon="receipt" label="Reçu" tone="ghost" onPress={() => navigation.navigate('Receipt', { id: c.id })} />
          </View>
        </View>
        </>
        )}
        </AsyncBoundary>
      </Screen>
    </View>
  );
}

function Row({ icon, label, value }: { icon: any; label: string; value: string }) {
  const { colors, fonts } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: colors.brandTint, alignItems: 'center', justifyContent: 'center' }}>
        <Glyph name={icon} size={16} color={colors.brand} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.head, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', color: colors.muted }}>{label}</Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.ink2 }}>{value}</Text>
      </View>
    </View>
  );
}
