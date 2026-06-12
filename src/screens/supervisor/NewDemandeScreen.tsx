import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '@/theme';
import { useAppStore } from '@/store/useAppStore';
import { AppHeader, Body, Card, Eyebrow, Glyph, Money, Screen, ZonePicker } from '@/components';
import { endpoints } from '@/api/endpoints';
import type { ClientType, Prestation } from '@/types';

const CAPACITY_PER_COURSE = 4; // m³ par course (réutilise la convention du mock)

/** FE-205 — formulaire « Nouvelle demande » : crée une prestation + ses courses. */
export function NewDemandeScreen() {
  const { colors, fonts, radius } = useTheme();
  const navigation = useNavigation();
  const addPrestation = useAppStore((s) => s.addPrestation);

  const [client, setClient] = useState('');
  const [type, setType] = useState<ClientType>('Particulier');
  const [phone, setPhone] = useState('');
  const [zone, setZone] = useState<string>('');
  const [address, setAddress] = useState('');
  const [volume, setVolume] = useState('');
  const [usd, setUsd] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const volumeNum = parseFloat(volume) || 0;
  const coursesTotal = Math.max(1, Math.ceil(volumeNum / CAPACITY_PER_COURSE));
  const usdNum = parseFloat(usd) || 0;

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (client.trim().length < 2) e.client = 'Nom du client requis.';
    if (phone.replace(/\D/g, '').length < 9) e.phone = 'Numéro invalide.';
    if (!zone) e.zone = 'Choisissez une zone.';
    if (address.trim().length < 3) e.address = 'Adresse requise.';
    if (volumeNum <= 0) e.volume = 'Volume estimé requis.';
    if (usdNum <= 0) e.usd = 'Montant requis.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    if (!validate()) return;
    setSaving(true);
    try {
      const id = 'PR-' + Math.floor(1000 + Math.random() * 9000);
      const prestation: Prestation = {
        id,
        client: client.trim(),
        contact: client.trim(),
        phone: phone.startsWith('+') ? phone : `+243 ${phone}`,
        type,
        zone,
        address: address.trim(),
        desc: `Vidange ~${volumeNum} m³`,
        coursesTotal,
        coursesDone: 0,
        capacity: `${CAPACITY_PER_COURSE} m³ / course`,
        usd: usdNum,
        status: 'planifie',
        pay: 'a_encaisser',
        time: '—',
        synced: false,
      };
      await addPrestation(prestation, endpoints.prestations);
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  }

  const field = (key: string) => ({
    borderWidth: 1.5,
    borderColor: errors[key] ? colors.danger : colors.line,
    borderRadius: radius.sm + 2,
    paddingHorizontal: 14,
    height: 48,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.ink,
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Nouvelle demande" subtitle="Créer une prestation" onBack={() => navigation.goBack()} />

        <Card style={{ gap: 14 }}>
          <Eyebrow>Client</Eyebrow>
          <View style={{ gap: 6 }}>
            <Body muted style={{ fontSize: 12 }}>Nom / raison sociale</Body>
            <TextInput value={client} onChangeText={setClient} placeholder="Ex. École Saint-Joseph" placeholderTextColor={colors.faint} style={field('client')} />
            {errors.client && <Text style={{ color: colors.danger, fontSize: 12, fontFamily: fonts.body }}>{errors.client}</Text>}
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {(['Particulier', 'Entreprise'] as ClientType[]).map((t) => {
              const on = type === t;
              return (
                <Pressable key={t} onPress={() => setType(t)} style={{ flex: 1, height: 44, borderRadius: radius.sm + 2, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? colors.brand : colors.surface2, borderWidth: 1, borderColor: on ? colors.brand : colors.line }}>
                  <Text style={{ fontFamily: fonts.head, fontWeight: '700', color: on ? '#fff' : colors.ink2 }}>{t}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={{ gap: 6 }}>
            <Body muted style={{ fontSize: 12 }}>Téléphone</Body>
            <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="81 234 56 78" placeholderTextColor={colors.faint} style={field('phone')} />
            {errors.phone && <Text style={{ color: colors.danger, fontSize: 12, fontFamily: fonts.body }}>{errors.phone}</Text>}
          </View>
        </Card>

        <Card style={{ gap: 14 }}>
          <Eyebrow>Lieu</Eyebrow>
          <ZonePicker value={zone} onChange={setZone} />
          {errors.zone && <Text style={{ color: colors.danger, fontSize: 12, fontFamily: fonts.body }}>{errors.zone}</Text>}
          <View style={{ gap: 6 }}>
            <Body muted style={{ fontSize: 12 }}>Adresse</Body>
            <TextInput value={address} onChangeText={setAddress} placeholder="Av. ... n°.., quartier" placeholderTextColor={colors.faint} style={field('address')} />
            {errors.address && <Text style={{ color: colors.danger, fontSize: 12, fontFamily: fonts.body }}>{errors.address}</Text>}
          </View>
        </Card>

        <Card style={{ gap: 14 }}>
          <Eyebrow>Intervention</Eyebrow>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1, gap: 6 }}>
              <Body muted style={{ fontSize: 12 }}>Volume estimé (m³)</Body>
              <TextInput value={volume} onChangeText={setVolume} keyboardType="numeric" placeholder="12" placeholderTextColor={colors.faint} style={field('volume')} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Body muted style={{ fontSize: 12 }}>Montant (USD)</Body>
              <TextInput value={usd} onChangeText={setUsd} keyboardType="numeric" placeholder="180" placeholderTextColor={colors.faint} style={field('usd')} />
            </View>
          </View>
          {(errors.volume || errors.usd) && <Text style={{ color: colors.danger, fontSize: 12, fontFamily: fonts.body }}>{errors.volume || errors.usd}</Text>}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Glyph name="route" size={16} color={colors.brand} />
              <Body>{coursesTotal} course{coursesTotal > 1 ? 's' : ''} générée{coursesTotal > 1 ? 's' : ''}</Body>
            </View>
            {usdNum > 0 && <Money usd={usdNum} size={18} />}
          </View>
        </Card>

        <Pressable
          onPress={submit}
          disabled={saving}
          style={({ pressed }) => ({ height: 54, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.brand, opacity: pressed || saving ? 0.9 : 1 })}
        >
          <Glyph name="check" size={18} color="#fff" />
          <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 16, color: '#fff' }}>Créer la prestation</Text>
        </Pressable>
      </Screen>
    </View>
  );
}
