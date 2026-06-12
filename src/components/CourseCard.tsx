import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { Prestation } from '@/types';
import { Glyph } from './Icon';
import { Card, H3, Money, StatusBadge } from './primitives';
import { SyncPill } from './chrome';

export function CourseCard({ c, onPress }: { c: Prestation; onPress?: () => void }) {
  const { colors, fonts } = useTheme();
  return (
    <Pressable onPress={onPress}>
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 12, flex: 1, minWidth: 0 }}>
            <View style={{ alignItems: 'center', gap: 2, paddingTop: 1 }}>
              <Text style={{ fontFamily: fonts.head, fontWeight: '700', fontSize: 15, color: colors.brand }}>{c.time}</Text>
              <Glyph name="clock" size={13} color={colors.faint} />
            </View>
            <View style={{ flex: 1, gap: 3, minWidth: 0 }}>
              <H3 numberOfLines={1}>{c.client}</H3>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Glyph name="pin" size={13} color={colors.faint} />
                <Text numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted, flex: 1 }}>
                  {c.zone} · {c.address}
                </Text>
              </View>
            </View>
          </View>
          <StatusBadge status={c.status} />
        </View>

        <View style={{ height: 1, backgroundColor: colors.line2 }} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Glyph name="route" size={15} color={colors.muted} />
              <Text style={{ fontFamily: fonts.body, fontSize: 13, color: colors.ink2 }}>
                <Text style={{ fontWeight: '700' }}>{c.coursesDone}/{c.coursesTotal}</Text> courses
              </Text>
            </View>
            <SyncPill synced={c.synced} />
          </View>
          <Money usd={c.usd} size={16} sub={false} />
        </View>
      </Card>
    </Pressable>
  );
}
