import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/api/errors';
import { useTheme } from '@/shared/theme';
import { AppText } from './AppText';
import { Button } from './Button';

export const LoadingState = ({ label = 'Loading…' }: { label?: string }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.center} accessibilityLabel={label}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
};

export const EmptyState = ({
  emoji = '🪙',
  title,
  message,
}: {
  emoji?: string;
  title: string;
  message?: string;
}) => (
  <View style={styles.center}>
    <AppText variant="display">{emoji}</AppText>
    <AppText variant="heading">{title}</AppText>
    {message ? (
      <AppText color="mutedForeground" style={styles.centerText}>
        {message}
      </AppText>
    ) : null}
  </View>
);

export const ErrorState = ({ error, onRetry }: { error: unknown; onRetry?: () => void }) => (
  <View style={styles.center}>
    <AppText variant="heading">Couldn't load this</AppText>
    <AppText color="mutedForeground" style={styles.centerText}>
      {errorMessage(error)}
    </AppText>
    {onRetry ? <Button label="Try again" variant="secondary" onPress={onRetry} /> : null}
  </View>
);

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 24 },
  centerText: { textAlign: 'center' },
});
