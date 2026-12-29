import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '@/shared/theme';
import { AppText } from './AppText';

export interface CardProps extends ViewProps {
  title?: string;
  action?: React.ReactNode;
}

/** Tonal surface with a 1px edge (the web's bento card). */
export const Card = ({ title, action, style, children, ...rest }: CardProps) => {
  const { colors, radius, spacing } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: radius['2xl'],
          padding: spacing.card,
        },
        style,
      ]}
      {...rest}>
      {title || action ? (
        <View style={[styles.header, { marginBottom: spacing.md }]}>
          {title ? <AppText variant="heading">{title}</AppText> : <View />}
          {action}
        </View>
      ) : null}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
