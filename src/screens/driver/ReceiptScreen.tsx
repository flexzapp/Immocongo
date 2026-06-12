import React, { useState } from 'react';
import { Linking, Pressable, Share, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Glyph, Logo, Money, Screen } from '@/components';
import { fmtCDF } from '@/data/mock';
import { paymentsRepo } from '@/data/repositories';
import { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Receipt'>;

export function ReceiptScreen({ route, navigation }: Props) {
  const { colors, fonts, radius } = useTheme();
  const c = useAppStore((s) => s.courses.find((x) => x.id === route.params.id));
  const [busy, setBusy] = useState(false);
  if (!c) return null;

  // FE-505 — récupère l'URL signée puis partage/ouvre via le système.
  async function withReceipt(action: 'share' | 'download') {
    setBusy(true);
    try {
      const r = await paymentsRepo.receipt('PAY-' + c!.id);
      if (action === 'download') {
        await Linking.openURL(r.url).catch(() => void 0);
      } else {
        try {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const Sharing = require('expo-sharing');
          if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(r.url);
          else await Share.share({ message: `Reçu ImmoCongo ${r.number} : ${r.url}` });
        } catch {
          await Share.share({ message: `Reçu ImmoCongo ${r.number} : ${r.url}` });
        }
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Reçu" subtitle={c.id} onBack={() => navigation.goBack()} />

        {/* En prod : expo-print → PDF, partage WhatsApp/SMS via expo-sharing */}
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 20, gap: 16 }}>
          <Logo size={36} />
          <View style={{ height: 1, backgroundColor: colors.line2 }} />
          <Line label="Client" value={c.client} />
          <Line label="Adresse" value={c.address} />
          <Line label="Prestation" value={c.desc} />
          <Line label="Courses" value={`${c.coursesTotal} × ${c.capacity}`} />
          <View style={{ height: 1, backgroundColor: colors.line2 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.head, fontWeight: '800', fontSize: 16, color: colors.ink }}>Total</Text>
            <View style={{ alignItems: 'flex-end' }}>
              <Money usd={c.usd} size={24} sub={false} />
              <Text style={{ fontFamily: fonts.head, fontSize: 12, color: colors.faint }}>≈ {fmtCDF(c.usd)}</Text>
            </View>
          </View>
          <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.okTint, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
            <Glyph name="checkCircle" size={14} color={colors.ok} />
            <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 12, color: colors.ok }}>Payé via Flexpaie</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn icon="download" label="Télécharger" tone="ghost" disabled={busy} onPress={() => withReceipt('download')} />
          <Btn icon="send" label="Envoyer le reçu" tone="brand" disabled={busy} onPress={() => withReceipt('share')} />
        </View>
      </Screen>
    </View>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  const { colors, fonts } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16 }}>
      <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.muted }}>{label}</Text>
      <Text style={{ fontFamily: fonts.head, fontSize: 14, fontWeight: '600', color: colors.ink, flexShrink: 1, textAlign: 'right' }}>{value}</Text>
    </View>
  );
}
function Btn({ icon, label, tone, onPress, disabled }: { icon: any; label: string; tone: 'brand' | 'ghost'; onPress?: () => void; disabled?: boolean }) {
  const { colors, fonts, radius } = useTheme();
  const primary = tone === 'brand';
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => ({ flex: 1, height: 52, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: primary ? colors.brand : colors.surface, borderWidth: primary ? 0 : 1.5, borderColor: colors.line, opacity: pressed || disabled ? 0.9 : 1 })}>
      <Glyph name={icon} size={18} color={primary ? '#fff' : colors.ink} />
      <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 14, color: primary ? '#fff' : colors.ink }}>{label}</Text>
    </Pressable>
  );
}
