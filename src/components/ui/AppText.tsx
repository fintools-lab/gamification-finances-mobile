import React from 'react';
import { Text, type TextProps } from 'react-native';

import { useTheme, type ColorName, type TextVariant } from '@/shared/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: ColorName;
}

/** Text with the brand fonts and theme colors. Use instead of <Text>. */
export const AppText = ({
  variant = 'body',
  color = 'foreground',
  style,
  ...rest
}: AppTextProps) => {
  const theme = useTheme();
  return <Text style={[theme.text[variant], { color: theme.colors[color] }, style]} {...rest} />;
};
