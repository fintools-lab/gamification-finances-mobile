import React from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { AppText, Badge, Screen } from '@/components/ui';
import { env } from '@/config/env';
import { LoginForm } from '@/features/auth';

const DEMO_EMAIL = 'demo@fintools.dev';

const LoginScreen = () => (
  <KeyboardAvoidingView
    style={styles.flex}
    behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <Screen edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <AppText variant="display">🪙</AppText>
        <AppText variant="title" accessibilityRole="header">
          Level up your finances
        </AppText>
        <AppText color="mutedForeground">
          Log what you spend, keep your streak and earn XP for every peso you save.
        </AppText>
      </View>

      <LoginForm defaultEmail={env.useMocks ? DEMO_EMAIL : ''} />

      {env.useMocks ? (
        <View style={styles.center}>
          <Badge tone="xp" label="Demo mode · any password works" />
        </View>
      ) : null}
    </Screen>
  </KeyboardAvoidingView>
);

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { gap: 8, marginTop: 32, marginBottom: 8 },
  center: { alignItems: 'center' },
});

export default LoginScreen;
