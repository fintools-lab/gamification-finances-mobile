import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { AppText } from './AppText';

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: ReadonlyArray<{ value: T; label: string; color?: string }>;
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

/** Single-choice pills (income/expense, account picker, theme picker). */
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { colors, radius } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={styles.row}>
      {options.map(opt => {
        const selected = opt.value === value;
        const tint = opt.color ?? colors.primary;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(opt.value)}
            style={[
              styles.option,
              {
                borderRadius: radius.full,
                borderColor: selected ? tint : colors.border,
                backgroundColor: selected ? tint : colors.muted,
              },
            ]}>
            <AppText
              variant="label"
              style={{ color: selected ? colors.background : colors.foreground }}>
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
});
