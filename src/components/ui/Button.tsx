import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { useTheme } from '@/shared/theme';
import { AppText } from './AppText';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button = ({
  label,
  variant = 'primary',
  loading,
  disabled,
  icon,
  style,
  ...rest
}: ButtonProps) => {
  const { colors, radius } = useTheme();
  const bg =
    variant === 'primary' ? colors.primary : variant === 'secondary' ? colors.muted : 'transparent';
  const fg = variant === 'primary' ? 'primaryForeground' : 'foreground';
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      style={state => [
        styles.base,
        {
          backgroundColor: bg,
          borderRadius: radius.xl,
          opacity: isDisabled ? 0.6 : state.pressed ? 0.85 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {loading ? <ActivityIndicator color={colors[fg]} /> : icon}
      <AppText variant="bodyStrong" color={fg}>
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: 20,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
