import React from 'react';

import { usePreferencesStore } from '../store/preferencesStore';
import type { TextVariant } from '../theme';
import { formatMoney } from '../utils/format';
import { AppText, type AppTextProps } from './AppText';

export interface MoneyProps extends Omit<AppTextProps, 'children' | 'variant'> {
  amount: number;
  variant?: Extract<TextVariant, 'money' | 'moneyLarge'>;
  signed?: boolean;
}

/** MXN amount in the mono font; respects the "hide amounts" preference. */
export const Money = ({ amount, variant = 'money', signed, ...rest }: MoneyProps) => {
  const hidden = usePreferencesStore(s => s.hideAmounts);
  return (
    <AppText variant={variant} {...rest}>
      {formatMoney(amount, { hidden, signed })}
    </AppText>
  );
};
