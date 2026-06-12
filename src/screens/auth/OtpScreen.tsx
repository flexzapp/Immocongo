import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, CodeInput } from '@/components';
import { authService } from '@/auth/authService';
import { registerPush } from '@/notifications/registerPush';
import type { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Otp'>;

/** FE-102 — saisie de l'OTP, renvoi temporisé (back-off), compteur de tentatives. */
export function OtpScreen() {
  const { colors, fonts } = useTheme();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'Otp'>>();
  const openSession = useAppStore((s) => s.openSession);

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (code.length === 4) void verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  async function verify() {
    setLoading(true);
    setError(null);
    try {
      const { needPin, role } = await authService.verifyOtp(params.phone, code);
      if (needPin) {
        navigation.navigate('SetPin', { phone: params.phone });
      } else {
        openSession(role);
        registerPush().catch(() => void 0);
      }
    } catch (e) {
      setAttempts((a) => a + 1);
      setError((e as Error).message);
      setCode('');
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (cooldown > 0) return;
    setError(null);
    try {
      await authService.requestOtp(params.phone.replace('+243', ''));
      setCooldown(Math.min(30 * (attempts + 1), 120)); // back-off
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <View style={{ flex: 1, paddingHorizontal: 16 }}>
        <AppHeader title="Code de vérification" subtitle="Étape 2 sur 3" onBack={() => navigation.goBack()} />
        <Body muted style={{ marginBottom: 24 }}>
          Saisissez le code à 4 chiffres envoyé au {params.phone}.{'\n'}
          <Body muted style={{ fontSize: 12 }}>(démo : code 0000)</Body>
        </Body>

        <CodeInput value={code} onChange={(v) => { setCode(v); setError(null); }} length={4} error={!!error} />

        {loading && <ActivityIndicator color={colors.brand} style={{ marginTop: 20 }} />}
        {error && (
          <Text style={{ textAlign: 'center', marginTop: 18, fontFamily: fonts.body, fontSize: 14, color: colors.danger }}>
            {error}{attempts > 1 ? ` (${attempts} tentatives)` : ''}
          </Text>
        )}

        <Pressable onPress={resend} disabled={cooldown > 0} style={{ marginTop: 28, alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 14, color: cooldown > 0 ? colors.faint : colors.brand }}>
            {cooldown > 0 ? `Renvoyer le code dans ${cooldown}s` : 'Renvoyer le code'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
