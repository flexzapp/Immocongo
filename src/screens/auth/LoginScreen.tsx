import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { Glyph, Logo } from '@/components';

export function LoginScreen() {
  const { colors, fonts, radius } = useTheme();
  const login = useAppStore((s) => s.login);
  const [phone, setPhone] = useState('081 234 56 78');
  const [pin, setPin] = useState('1234');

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

          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              padding: 18,
              gap: 16,
              marginBottom: 24,
            }}
          >
            <View style={{ gap: 6 }}>
              <Text style={{ fontFamily: fonts.head, fontSize: 13, fontWeight: '700', color: colors.ink2 }}>Numéro de téléphone</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.sm + 2, paddingHorizontal: 14, height: 50 }}>
                <Text style={{ fontFamily: fonts.head, fontWeight: '600', color: colors.muted, fontSize: 15, marginRight: 10 }}>+243</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  style={{ flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.ink }}
                />
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <Text style={{ fontFamily: fonts.head, fontSize: 13, fontWeight: '700', color: colors.ink2 }}>Code PIN</Text>
              <TextInput
                value={pin}
                onChangeText={setPin}
                keyboardType="number-pad"
                secureTextEntry
                maxLength={4}
                style={{ borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.sm + 2, paddingHorizontal: 14, height: 50, fontFamily: fonts.body, fontSize: 18, letterSpacing: 6, color: colors.ink }}
              />
            </View>

            <Pressable
              onPress={login}
              style={({ pressed }) => ({
                backgroundColor: colors.brand,
                borderRadius: radius.md,
                height: 52,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>Se connecter</Text>
              <Glyph name="chevR" size={18} color="#fff" />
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
