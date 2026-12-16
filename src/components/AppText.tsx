import React from 'react';
import { Text, type TextProps } from 'react-native';

import { useTheme, type ColorTokens, type TextVariant } from '../theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: keyof ColorTokens;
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
