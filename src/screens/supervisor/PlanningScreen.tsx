import React, { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppHeader, AsyncBoundary, Body, Card, Eyebrow, Glyph, H3, Money, Screen, StatusBadge } from '@/components';
import { useAsync } from '@/hooks/useAsync';
import { prestationsRepo, trucksRepo, assignmentsRepo } from '@/data/repositories';
import type { Prestation, Truck } from '@/types';

const SLOTS = ['Matin (08-12)', 'Après-midi (12-16)', 'Soir (16-19)'];

/** FE-603 — planning & affectation (prestation → camion/conducteur + créneau). */
export function PlanningScreen() {
  const { colors, fonts, radius } = useTheme();
  const prest = useAsync(() => prestationsRepo.list({ scope: 'all' }), []);
  const fleet = useAsync(() => trucksRepo.list(), []);

  const [target, setTarget] = useState<Prestation | null>(null);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [assigned, setAssigned] = useState<Record<string, { truck: string; slot: string }>>({});
  const [conflict, setConflict] = useState<string | null>(null);

  const planifiables = (prest.data ?? []).filter((p) => p.status === 'planifie' || p.status === 'incident');

  async function assign(truck: Truck) {
    if (!target) return;
    // détection de conflit : même camion déjà pris sur ce créneau.
    const clash = Object.entries(assigned).find(([, a]) => a.truck === truck.id && a.slot === slot);
    if (clash) {
      setConflict(`${truck.id} est déjà affecté sur ce créneau (${slot}).`);
      return;
    }
    await assignmentsRepo.create({ prestationId: target.id, truckId: truck.id, slot });
    setAssigned((s) => ({ ...s, [target.id]: { truck: truck.id, slot } }));
    setTarget(null);
    setConflict(null);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title="Planning" subtitle="Affectations & tournées" />

        <AsyncBoundary
          loading={prest.loading && !prest.data}
          error={prest.error}
          onRetry={prest.refetch}
          isEmpty={planifiables.length === 0}
        >
          {planifiables.map((p) => {
            const a = assigned[p.id];
            return (
              <Card key={p.id} style={{ gap: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <H3>{p.client}</H3>
                    <Body muted>{p.zone} · {p.address}</Body>
                  </View>
                  <StatusBadge status={p.status} />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Money usd={p.usd} size={16} sub={false} />
                  {a ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.okTint, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 }}>
                      <Glyph name="truck" size={14} color={colors.ok} />
                      <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 12, color: colors.ok }}>{a.truck} · {a.slot.split(' ')[0]}</Text>
                    </View>
                  ) : (
                    <Pressable onPress={() => { setTarget(p); setConflict(null); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.brand, paddingHorizontal: 14, height: 40, borderRadius: radius.md, opacity: pressed ? 0.9 : 1 })}>
                      <Glyph name="plus" size={16} color="#fff" />
                      <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 13, color: '#fff' }}>Affecter</Text>
                    </Pressable>
                  )}
                </View>
              </Card>
            );
          })}
        </AsyncBoundary>
      </Screen>

      <Modal visible={!!target} transparent animationType="slide" onRequestClose={() => setTarget(null)}>
        <Pressable onPress={() => setTarget(null)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
          <Pressable onPress={(e) => e.stopPropagation()} style={{ backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: 20, paddingBottom: 34, gap: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.head, fontWeight: '800', fontSize: 18, color: colors.ink }}>Affecter — {target?.client}</Text>
              <Pressable onPress={() => setTarget(null)} hitSlop={8}><Glyph name="x" size={22} color={colors.muted} /></Pressable>
            </View>

            <Eyebrow>Créneau</Eyebrow>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {SLOTS.map((s) => {
                const on = s === slot;
                return (
                  <Pressable key={s} onPress={() => { setSlot(s); setConflict(null); }} style={{ flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center', backgroundColor: on ? colors.brandTint : colors.surface2, borderWidth: 1, borderColor: on ? colors.brand : colors.line }}>
                    <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 11, color: on ? colors.brand : colors.muted }}>{s.split(' ')[0]}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Eyebrow>Camion / conducteur</Eyebrow>
            {(fleet.data ?? []).filter((t) => t.state !== 'maintenance').map((t) => (
              <Pressable key={t.id} onPress={() => assign(t)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, opacity: pressed ? 0.9 : 1 })}>
                <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: colors.brandTint, alignItems: 'center', justifyContent: 'center' }}>
                  <Glyph name="truck" size={18} color={colors.brand} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.head, fontWeight: '700', color: colors.ink }}>{t.id} · {t.cap}</Text>
                  <Body muted style={{ fontSize: 12 }}>{t.driver} · {t.zone}</Body>
                </View>
                <Glyph name="chevR" size={18} color={colors.faint} />
              </Pressable>
            ))}

            {conflict && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.dangerTint, padding: 10, borderRadius: radius.sm }}>
                <Glyph name="alert" size={16} color={colors.danger} />
                <Body style={{ color: colors.danger, flex: 1 }}>{conflict}</Body>
              </View>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
