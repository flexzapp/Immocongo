import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, Card, Eyebrow, Glyph, Money, Screen } from '@/components';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

export function PaymentScreen({ route, navigation }: Props) {
  const { colors, fonts, radius } = useTheme();
  const c = useAppStore((s) => s.courses.find((x) => x.id === route.params.id));
  const updateCourse = useAppStore((s) => s.updateCourse);
  const [link, setLink] = useState<string | null>(null);
  if (!c) return null;

  // En production : POST vers l'API Flexpaie côté serveur, qui renvoie l'URL.
  const generate = () => setLink(`https://pay.flexpaie.example/${c.id}`);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Paiement Flexpaie" subtitle={c.client} onBack={() => navigation.goBack()} />

        <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}>
          <Eyebrow>Montant à encaisser</Eyebrow>
          <Money usd={c.usd} size={34} />
        </Card>

        {!link ? (
          <Pressable
            onPress={generate}
            style={({ pressed }) => ({ backgroundColor: colors.brand, height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}
          >
            <Glyph name="wallet" size={18} color="#fff" />
            <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 16 }}>Générer le lien Flexpaie</Text>
          </Pressable>
        ) : (
          <View style={{ gap: 10 }}>
            <Card style={{ gap: 8 }}>
              <Eyebrow>Lien de paiement</Eyebrow>
              <Body style={{ color: colors.brand }}>{link}</Body>
            </Card>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Action icon="message" label="SMS" onPress={() => Linking.openURL(`sms:${c.phone}?body=${encodeURIComponent('Lien de paiement ImmoCongo : ' + link)}`)} />
              <Action icon="send" label="WhatsApp" onPress={() => Linking.openURL(`https://wa.me/${c.phone.replace(/\D/g, '')}?text=${encodeURIComponent(link)}`)} />
            </View>
            <Pressable
              onPress={() => { updateCourse(c.id, { pay: 'paye' }); navigation.navigate('Receipt', { id: c.id }); }}
              style={({ pressed }) => ({ backgroundColor: colors.ok, height: 52, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.9 : 1 })}
            >
              <Glyph name="checkCircle" size={18} color="#fff" />
              <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 15 }}>Marquer comme payé</Text>
            </Pressable>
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
