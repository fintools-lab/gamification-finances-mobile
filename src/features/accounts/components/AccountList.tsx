import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, Money } from '@/components/ui';

import { useAccounts } from '../api/accountQueries';
import { ACCOUNT_TYPE_LABELS } from '../model/accounts';

/** Each account with its type and balance. */
export const AccountList = () => {
  const accounts = useAccounts();
  return (
    <Card title="Accounts">
      {accounts.data?.map(a => (
        <View key={a.id} style={styles.between}>
          <View>
            <AppText variant="bodyStrong">{a.name}</AppText>
            <AppText variant="caption" color="mutedForeground">
              {ACCOUNT_TYPE_LABELS[a.type]}
            </AppText>
          </View>
          <Money amount={a.balance} color={a.balance < 0 ? 'expense' : 'foreground'} />
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
});
