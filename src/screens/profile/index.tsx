import React from 'react';
import { StyleSheet } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { env } from '@/config/env';
import { AccountList } from '@/features/accounts';
import { useLogout } from '@/features/auth';
import { AchievementsGrid, ProgressSummary } from '@/features/gamification';
import { AppearanceSettings, UserIdentity } from '@/features/profile';

const ProfileScreen = () => {
  const logout = useLogout();
  return (
    <Screen title="Profile">
      <Card>
        <UserIdentity />
        <ProgressSummary />
      </Card>
      <AchievementsGrid />
      <AccountList />
      <AppearanceSettings />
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
  center: { textAlign: 'center' },
});

export default ProfileScreen;
