import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, Share, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, Card, Eyebrow, Glyph, Money, Screen } from '@/components';
import { paymentsRepo, type Payment } from '@/data/repositories';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

export function PaymentScreen({ route, navigation }: Props) {
  const { colors, fonts, radius } = useTheme();
  const c = useAppStore((s) => s.courses.find((x) => x.id === route.params.id));
  const updateCourse = useAppStore((s) => s.updateCourse);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!c) return null;

  // FE-501 — génère le lien Flexpaie via le serveur (idempotent).
  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const p = await paymentsRepo.create(c!.id, c!.usd);
      setPayment(p);
      updateCourse(c!.id, { pay: 'en_attente' });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  // FE-502 — envoi serveur + repli partage natif.
  async function send(channel: 'sms' | 'whatsapp') {
    if (!payment) return;
    try {
      await paymentsRepo.send(payment.id, channel);
    } catch {
      /* on tente quand même le canal direct ci-dessous */
    }
    const msg = `Lien de paiement ImmoCongo : ${payment.link}`;
    const url =
      channel === 'sms'
        ? `sms:${c!.phone}?body=${encodeURIComponent(msg)}`
        : `https://wa.me/${c!.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
    const ok = await Linking.canOpenURL(url).catch(() => false);
    if (ok) Linking.openURL(url);
    else Share.share({ message: msg }); // repli partage natif
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Paiement Flexpaie" subtitle={c.client} onBack={() => navigation.goBack()} />

        <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}>
          <Eyebrow>Montant à encaisser</Eyebrow>
          <Money usd={c.usd} size={34} />
        </Card>

        {error && <Body style={{ color: colors.danger }}>{error}</Body>}

        {!payment ? (
          <Pressable
            onPress={generate}
            disabled={loading}
            style={({ pressed }) => ({ backgroundColor: colors.brand, height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed || loading ? 0.9 : 1 })}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Glyph name="wallet" size={18} color="#fff" />}
            <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>Générer le lien Flexpaie</Text>
          </Pressable>
        ) : (
          <View style={{ gap: 10 }}>
            <Card style={{ gap: 8 }}>
              <Eyebrow>Lien de paiement</Eyebrow>
              <Body style={{ color: colors.brand }}>{payment.link}</Body>
              {payment.ussd && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Glyph name="phone" size={14} color={colors.muted} />
                  <Body muted>USSD : {payment.ussd}</Body>
                </View>
              )}
            </Card>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Action icon="message" label="SMS" onPress={() => send('sms')} />
              <Action icon="send" label="WhatsApp" onPress={() => send('whatsapp')} />
            </View>
            <Pressable
              onPress={() => { updateCourse(c.id, { pay: 'paye' }); navigation.navigate('Receipt', { id: c.id }); }}
              style={({ pressed }) => ({ backgroundColor: colors.ok, height: 52, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}
            >
              <Glyph name="checkCircle" size={18} color="#fff" />
              <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 15 }}>Confirmer le paiement</Text>
            </Pressable>
            <Body muted style={{ textAlign: 'center', fontSize: 12 }}>
              Le statut passera « Payée » automatiquement à la confirmation Flexpaie (push/synchro).
            </Body>
          </View>
        )}
      </Screen>
    </View>
  );
}

function Action({ icon, label, onPress }: { icon: any; label: string; onPress: () => void }) {
  const { colors, fonts, radius } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, height: 50, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}
    >
      <Glyph name={icon} size={18} color={colors.ink} />
      <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 14, color: colors.ink }}>{label}</Text>
    </Pressable>
  );
}
