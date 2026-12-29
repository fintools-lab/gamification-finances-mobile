import React, { forwardRef } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '@/shared/theme';
import { AppText } from './AppText';

export interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export type TextInputRef = React.ComponentRef<typeof TextInput>;

export const TextField = forwardRef<TextInputRef, TextFieldProps>(
  ({ label, error, style, ...rest }, ref) => {
    const { colors, radius, text } = useTheme();
    return (
      <View style={styles.wrap}>
        <AppText variant="label" color="mutedForeground">
          {label}
        </AppText>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            text.body,
            {
              color: colors.foreground,
              backgroundColor: colors.muted,
              borderColor: error ? colors.errorText : colors.border,
              borderRadius: radius.xl,
            },
            style,
          ]}
          {...rest}
        />
        {error ? (
          <AppText variant="caption" color="errorText" accessibilityRole="alert">
            {error}
          </AppText>
        ) : null}
      </View>
    );
  },
);
TextField.displayName = 'TextField';

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  input: { minHeight: 48, paddingHorizontal: 14, borderWidth: 1 },
});
