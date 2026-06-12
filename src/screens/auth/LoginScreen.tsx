import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { Glyph, Logo } from '@/components';
import { authService } from '@/auth/authService';
import { getRememberedPhone } from '@/auth/session';
import { registerPush } from '@/notifications/registerPush';
import type { RootStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Login'>;

/**
 * FE-101 — saisie du numéro (étape 1, demande d'OTP).
 * FE-104 — si un numéro est mémorisé, bascule en mode reconnexion par PIN.
 */
export function LoginScreen() {
  const { colors, fonts, radius } = useTheme();
  const navigation = useNavigation<Nav>();
  const openSession = useAppStore((s) => s.openSession);

  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [knownUser, setKnownUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getRememberedPhone().then((p) => {
      if (p) {
        setPhone(p);
        setKnownUser(true);
      }
    });
  }, []);

  async function onRequestOtp() {
    setError(null);
    setLoading(true);
    try {
      const { phone: e164 } = await authService.requestOtp(phone);
      navigation.navigate('Otp', { phone: e164 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function onLoginPin() {
    setError(null);
    setLoading(true);
    try {
      const s = await authService.loginPin(phone, pin);
      openSession(s.role);
      registerPush().catch(() => void 0); // FE-108 best-effort post-login
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const inputRow = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderWidth: 1.5,
    borderColor: error ? colors.danger : colors.line,
    borderRadius: radius.sm + 2,
    paddingHorizontal: 14,
    height: 50,
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.brandDeep }}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 26, paddingTop: 24, justifyContent: 'space-between' }}>
          <View style={{ gap: 24 }}>
            <Logo size={46} light />
            <View style={{ gap: 10, marginTop: 8 }}>
              <Text style={{ color: '#fff', fontFamily: fonts.head, fontSize: 30, fontWeight: '800', letterSpacing: -0.6, lineHeight: 36 }}>
                Gérez vos courses{'\n'}de vidange, partout.
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.78)', fontFamily: fonts.body, fontSize: 15, lineHeight: 22 }}>
                Suivi des interventions, paiement Flexpaie et reçus — même hors-ligne.
              </Text>
            </View>
          </View>

          <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: 18, gap: 16, marginBottom: 24 }}>
            <View style={{ gap: 6 }}>
              <Text style={{ fontFamily: fonts.head, fontSize: 13, fontWeight: '700', color: colors.ink2 }}>Numéro de téléphone</Text>
              <View style={inputRow}>
                <Text style={{ fontFamily: fonts.head, fontWeight: '600', color: colors.muted, fontSize: 15, marginRight: 10 }}>+243</Text>
                <TextInput
                  value={phone}
                  onChangeText={(t) => { setPhone(t); setError(null); }}
                  keyboardType="phone-pad"
                  placeholder="81 234 56 78"
                  placeholderTextColor={colors.faint}
                  style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.ink }}
                />
                {knownUser && (
                  <Pressable onPress={() => { setKnownUser(false); setPin(''); }} hitSlop={8}>
                    <Text style={{ fontFamily: fonts.head, fontSize: 12, fontWeight: '700', color: colors.brand }}>Changer</Text>
                  </Pressable>
                )}
              </View>
            </View>

            {knownUser && (
              <View style={{ gap: 6 }}>
                <Text style={{ fontFamily: fonts.head, fontSize: 13, fontWeight: '700', color: colors.ink2 }}>Code PIN</Text>
                <TextInput
                  value={pin}
                  onChangeText={(t) => { setPin(t); setError(null); }}
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={4}
                  placeholder="••••"
                  placeholderTextColor={colors.faint}
                  style={{ borderWidth: 1.5, borderColor: error ? colors.danger : colors.line, borderRadius: radius.sm + 2, paddingHorizontal: 14, height: 50, fontFamily: fonts.body, fontSize: 18, letterSpacing: 6, color: colors.ink }}
                />
              </View>
            )}

            {error && (
              <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.danger }}>{error}</Text>
            )}

            <Pressable
              onPress={knownUser ? onLoginPin : onRequestOtp}
              disabled={loading}
              style={({ pressed }) => ({
                backgroundColor: colors.brand,
                borderRadius: radius.md,
                height: 52,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                opacity: pressed || loading ? 0.9 : 1,
              })}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>
                    {knownUser ? 'Se connecter' : 'Recevoir le code'}
                  </Text>
                  <Glyph name="chevR" size={18} color="#fff" />
                </>
              )}
            </Pressable>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Glyph name="cloud" size={14} color={colors.faint} />
              <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.muted }}>Vos données restent disponibles hors-ligne</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
