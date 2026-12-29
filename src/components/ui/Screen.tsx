import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';
import { AppText } from './AppText';

export interface ScreenProps {
  title?: string;
  subtitle?: string;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
  /** Enables pull-to-refresh. */
  onRefresh?: () => void;
  refreshing?: boolean;
  scroll?: boolean;
  edges?: Edge[];
}

/** Safe-area page with a large title, scroll and pull-to-refresh. */
export const Screen = ({
  title,
  subtitle,
  headerRight,
  children,
  onRefresh,
  refreshing = false,
  scroll = true,
  edges = ['top'],
}: ScreenProps) => {
  const { colors, spacing } = useTheme();
  const header = title ? (
    <View style={[styles.header, { marginBottom: spacing.lg }]}>
      <View style={styles.flex}>
        <AppText variant="title" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="body" color="mutedForeground">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {headerRight}
    </View>
  ) : null;
  const content = { padding: spacing.lg, gap: spacing.gutter, paddingBottom: spacing.xxl };

  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            ) : undefined
          }>
          {header}
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, content]}>
          {header}
          {children}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
});
