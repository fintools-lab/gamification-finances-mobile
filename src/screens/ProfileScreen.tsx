import { LevelBadge, StreakFlame, XpBar } from '@fintools-lab/ui-native';
import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { env } from '../app/env';
import { AppText, Button, Card, Money, Screen, SegmentedControl } from '../components';
import { ACCOUNT_TYPE_LABELS, useAccounts } from '../features/accounts';
import { useLogout, useSessionUser } from '../features/auth';
import { usePlayerProgress } from '../features/gamification';
import { usePreferencesStore, type ThemeMode } from '../store/preferencesStore';
import { useTheme, withAlpha } from '../theme';

export const ProfileScreen = () => {
  const { colors } = useTheme();
  const me = useSessionUser();
  const accounts = useAccounts();
  const logout = useLogout();
  const { progress } = usePlayerProgress();
  const themeMode = usePreferencesStore(s => s.themeMode);
  const setThemeMode = usePreferencesStore(s => s.setThemeMode);
  const hideAmounts = usePreferencesStore(s => s.hideAmounts);
  const toggleHideAmounts = usePreferencesStore(s => s.toggleHideAmounts);

  const initials = (me.data?.name ?? '?')
    .split(' ')
    .map(p => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Screen title="Profile">
      <Card>
        <View style={styles.identity}>
          <View style={[styles.avatar, { backgroundColor: withAlpha(colors.level, 0.15) }]}>
            <AppText variant="heading" color="level">
              {initials}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="heading">{me.data?.name ?? '…'}</AppText>
            <AppText color="mutedForeground">{me.data?.email}</AppText>
          </View>
        </View>
        <View style={styles.badges}>
          <LevelBadge level={progress.level} />
          <StreakFlame days={progress.streak} atRisk={progress.streakAtRisk} size="sm" />
        </View>
        <XpBar
          current={progress.xpIntoLevel}
          max={progress.xpForNextLevel}
          level={progress.level}
        />
      </Card>

      <Card title="Achievements">
        <View style={styles.achievements}>
          {progress.achievements.map(a => (
            <View
              key={a.id}
              accessibilityLabel={`${a.title}${a.unlocked ? ', unlocked' : ', locked'}`}
              style={[
                styles.achievement,
                { borderColor: colors.border, opacity: a.unlocked ? 1 : 0.45 },
              ]}>
              <AppText variant="title">{a.emoji}</AppText>
              <AppText variant="label" style={styles.center}>
                {a.title}
              </AppText>
              <AppText variant="caption" color="mutedForeground" style={styles.center}>
                {a.description}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card title="Accounts">
        {accounts.data?.map(a => (
          <View key={a.id} style={styles.between}>
            <View>
              <AppText variant="bodyStrong">{a.name}</AppText>
              <AppText variant="caption" color="mutedForeground">
                {ACCOUNT_TYPE_LABELS[a.type]}
              </AppText>
            </View>
            <Money amount={a.balance} color={a.balance < 0 ? 'expense' : 'foreground'} />
          </View>
        ))}
      </Card>

      <Card title="Appearance">
        <View style={styles.gap}>
          <SegmentedControl<ThemeMode>
            accessibilityLabel="Theme"
            value={themeMode}
            onChange={setThemeMode}
            options={[
              { value: 'system', label: 'System' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
          />
          <View style={styles.between}>
            <AppText>Hide amounts</AppText>
            <Switch
              value={hideAmounts}
              onValueChange={toggleHideAmounts}
              accessibilityLabel="Hide amounts"
            />
          </View>
        </View>
      </Card>

      <Button
        label="Sign out"
        variant="secondary"
        onPress={() => logout.mutate()}
        loading={logout.isPending}
        testID="profile-signout"
      />
      <AppText variant="caption" color="mutedForeground" style={styles.center}>
        {env.useMocks ? 'Demo mode (mock data)' : env.apiBaseUrl} · {env.appEnv}
      </AppText>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: 12 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badges: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  achievements: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  achievement: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 4,
    padding: 10,
    borderWidth: 1,
    borderRadius: 12,
  },
  center: { textAlign: 'center' },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
});
