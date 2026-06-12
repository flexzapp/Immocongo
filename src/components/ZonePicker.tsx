/**
 * FE-207 — Sélecteur de zones (référentiel serveur, cache léger).
 * Consomme `GET /reference/zones` via le repository, avec repli mock.
 */
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { referenceRepo } from '@/data/repositories';
import { Body } from './primitives';

export function ZonePicker({
  value,
  onChange,
}: {
  value?: string;
  onChange: (zone: string) => void;
}) {
  const { colors, radius, fonts } = useTheme();
  const [zones, setZones] = useState<string[]>([]);

  useEffect(() => {
    let alive = true;
    referenceRepo.zones().then((z) => alive && setZones(z)).catch(() => void 0);
    return () => {
      alive = false;
    };
  }, []);

  return (
    <View style={{ gap: 6 }}>
      <Body muted style={{ fontSize: 12 }}>Zone d'intervention</Body>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {zones.map((z) => {
          const active = z === value;
          return (
            <Pressable
              key={z}
              onPress={() => onChange(z)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={{
                paddingHorizontal: 14,
                height: 40,
                justifyContent: 'center',
                borderRadius: radius.pill,
                borderWidth: 1.5,
                borderColor: active ? colors.brand : colors.line,
                backgroundColor: active ? colors.brandTint : colors.surface,
              }}
            >
              <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 13, color: active ? colors.brand : colors.ink2 }}>
                {z}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
