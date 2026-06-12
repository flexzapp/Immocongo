/**
 * Champ code à N cases (OTP / PIN). Un seul TextInput masqué pilote l'affichage
 * des cases pour rester simple et accessible.
 */
import React, { useRef } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useTheme } from '@/theme';

export function CodeInput({
  value,
  onChange,
  length = 4,
  secure = false,
  error = false,
  autoFocus = true,
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  secure?: boolean;
  error?: boolean;
  autoFocus?: boolean;
}) {
  const { colors, fonts, radius } = useTheme();
  const ref = useRef<TextInput>(null);
  const cells = Array.from({ length });

  return (
    <Pressable onPress={() => ref.current?.focus()} style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
      {cells.map((_, i) => {
        const char = value[i];
        const filled = char !== undefined;
        const active = i === value.length;
        return (
          <View
            key={i}
            style={{
              width: 56,
              height: 64,
              borderRadius: radius.md,
              borderWidth: 2,
              borderColor: error ? colors.danger : active ? colors.brand : filled ? colors.line : colors.line2,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: fonts.head, fontSize: 26, fontWeight: '800', color: colors.ink }}>
              {filled ? (secure ? '•' : char) : ''}
            </Text>
          </View>
        );
      })}
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/[^\d]/g, '').slice(0, length))}
        keyboardType="number-pad"
        autoFocus={autoFocus}
        maxLength={length}
        style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
      />
    </Pressable>
  );
}
