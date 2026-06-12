import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme';
import { AppHeader, Body, Card, Eyebrow, Glyph, Screen } from '@/components';
import { IconName } from '@/components';

export function Placeholder({
  title,
  subtitle,
  icon,
  note,
}: {
  title: string;
  subtitle?: string;
  icon: IconName;
  note: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.bg }} />
      <Screen>
        <AppHeader title={title} subtitle={subtitle} />
        <Card style={{ alignItems: 'center', paddingVertical: 36, gap: 12 }}>
          <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: colors.brandTint, alignItems: 'center', justifyContent: 'center' }}>
            <Glyph name={icon} size={26} color={colors.brand} />
          </View>
          <Eyebrow>Écran à implémenter</Eyebrow>
          <Body muted style={{ textAlign: 'center' }}>
            {note}
          </Body>
        </Card>
      </Screen>
    </View>
  );
}
