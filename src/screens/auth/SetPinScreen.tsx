import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, CodeInput, Glyph } from '@/components';
import { authService } from '@/auth/authService';
import { registerPush } from '@/notifications/registerPush';
import type { RootStackParamList } from '@/navigation/types';

/** FE-103 — définir le PIN (saisie + confirmation, anti-PIN-trivial). */
export function SetPinScreen() {
  const { colors, fonts, radius } = useTheme();
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'SetPin'>>();
  const openSession = useAppStore((s) => s.openSession);

  const [step, setStep] = useState<'set' | 'confirm'>('set');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function onSetComplete(v: string) {
    setPin(v);
    if (v.length === 4) {
      if (authService.isTrivialPin(v)) {
        setError('PIN trop simple. Évitez 1234, 0000, etc.');
        setPin('');
        return;
      }
      setError(null);
      setStep('confirm');
    }
  }

  async function onConfirmComplete(v: string) {
    setConfirm(v);
    if (v.length !== 4) return;
    setLoading(true);
    setError(null);
    try {
      const s = await authService.setPin(params.phone, pin, v);
      openSession(s.role);
      registerPush().catch(() => void 0);
    } catch (e) {
      setError((e as Error).message);
      setConfirm('');
      setStep('set');
      setPin('');
    } finally {
      setLoading(false);
    }
  }

  const isConfirm = step === 'confirm';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <View style={{ flex: 1, paddingHorizontal: 16 }}>
        <AppHeader
          title={isConfirm ? 'Confirmez le code' : 'Créez votre code PIN'}
          subtitle="Étape 3 sur 3"
          onBack={() => (isConfirm ? (setStep('set'), setConfirm('')) : navigation.goBack())}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 24 }}>
          <Glyph name="settings" size={16} color={colors.brand} />
          <Body muted>Ce code vous permettra de vous reconnecter rapidement.</Body>
        </View>

        {isConfirm ? (
          <CodeInput value={confirm} onChange={onConfirmComplete} length={4} secure error={!!error} />
        ) : (
          <CodeInput value={pin} onChange={onSetComplete} length={4} secure error={!!error} />
        )}

        {loading && <ActivityIndicator color={colors.brand} style={{ marginTop: 20 }} />}
        {error && (
          <Text style={{ textAlign: 'center', marginTop: 18, fontFamily: fonts.body, fontSize: 14, color: colors.danger }}>{error}</Text>
        )}

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 28 }}>
          <View style={{ width: 28, height: 4, borderRadius: 2, backgroundColor: colors.brand }} />
          <View style={{ width: 28, height: 4, borderRadius: 2, backgroundColor: isConfirm ? colors.brand : colors.line }} />
        </View>
      </View>
    </View>
  );
}
