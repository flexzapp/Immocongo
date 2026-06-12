/**
 * FE-004 / FE-704 — Conventions d'états : chargement / erreur / vide.
 * Composants génériques réutilisés sur tous les écrans de données.
 */
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { Body, Card, Eyebrow } from './primitives';
import { Glyph, IconName } from './Icon';

/* ---------- Chargement (skeleton léger) ---------- */
export function LoadingState({ label = 'Chargement…', rows = 3 }: { label?: string; rows?: number }) {
  const { colors, space } = useTheme();
  return (
    <View style={{ gap: space.gap }}>
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} />
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingTop: 4 }}>
        <ActivityIndicator color={colors.brand} />
        <Body muted>{label}</Body>
      </View>
    </View>
  );
}

export function Skeleton({ height = 78 }: { height?: number }) {
  const { colors, radius } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      style={{ height, borderRadius: radius.md, backgroundColor: colors.line2, opacity: 0.7 }}
    />
  );
}

/* ---------- Erreur + Réessayer ---------- */
export function ErrorState({
  message = 'Impossible de charger les données.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const { colors, radius, fonts } = useTheme();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 30, gap: 12 }}>
      <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: colors.dangerTint, alignItems: 'center', justifyContent: 'center' }}>
        <Glyph name="alert" size={24} color={colors.danger} />
      </View>
      <Body muted style={{ textAlign: 'center' }}>{message}</Body>
      {onRetry && (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            backgroundColor: colors.brand,
            borderRadius: radius.md,
            paddingHorizontal: 18,
            height: 44,
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <Glyph name="refresh" size={16} color="#fff" />
          <Text style={{ color: '#fff', fontFamily: fonts.head, fontWeight: '700', fontSize: 14 }}>Réessayer</Text>
        </Pressable>
      )}
    </Card>
  );
}

/* ---------- Vide ---------- */
export function EmptyState({
  icon = 'list',
  title = 'Rien à afficher',
  note,
}: {
  icon?: IconName;
  title?: string;
  note?: string;
}) {
  const { colors } = useTheme();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 32, gap: 10 }}>
      <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: colors.brandTint, alignItems: 'center', justifyContent: 'center' }}>
        <Glyph name={icon} size={24} color={colors.brand} />
      </View>
      <Eyebrow>{title}</Eyebrow>
      {note ? <Body muted style={{ textAlign: 'center' }}>{note}</Body> : null}
    </Card>
  );
}

/**
 * Aiguilleur pratique : enveloppe une zone de données et choisit l'état à rendre.
 * `isEmpty` est évalué quand il n'y a ni chargement ni erreur.
 */
export function AsyncBoundary({
  loading,
  error,
  isEmpty,
  onRetry,
  empty,
  loadingLabel,
  children,
}: {
  loading: boolean;
  error?: unknown;
  isEmpty?: boolean;
  onRetry?: () => void;
  empty?: React.ReactNode;
  loadingLabel?: string;
  children: React.ReactNode;
}) {
  if (loading) return <LoadingState label={loadingLabel} />;
  if (error) {
    const msg = error instanceof Error ? error.message : undefined;
    return <ErrorState message={msg} onRetry={onRetry} />;
  }
  if (isEmpty) return <>{empty ?? <EmptyState />}</>;
  return <>{children}</>;
}
