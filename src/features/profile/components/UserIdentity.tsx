import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useSessionUser } from '@/features/auth';
import { useTheme, withAlpha } from '@/shared/theme';

/** "JG" → initials from a full name. */
const initialsOf = (name: string | undefined): string =>
  (name ?? '?')
    .split(' ')
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Avatar with initials, name and email of the signed-in user. */
export const UserIdentity = () => {
  const { colors } = useTheme();
  const me = useSessionUser();
  return (
    <View style={styles.identity}>
      <View style={[styles.avatar, { backgroundColor: withAlpha(colors.level, 0.15) }]}>
        <AppText variant="heading" color="level">
          {initialsOf(me.data?.name)}
        </AppText>
      </View>
      <View style={styles.flex}>
        <AppText variant="heading">{me.data?.name ?? '…'}</AppText>
        <AppText color="mutedForeground">{me.data?.email}</AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
