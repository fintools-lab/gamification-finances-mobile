import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText, Card, SegmentedControl } from '@/components/ui';
import { usePreferencesStore, type ThemeMode } from '@/shared/preferences/preferencesStore';

/** Theme (system / light / dark) and the "hide amounts" switch. */
export const AppearanceSettings = () => {
  const themeMode = usePreferencesStore(s => s.themeMode);
  const setThemeMode = usePreferencesStore(s => s.setThemeMode);
  const hideAmounts = usePreferencesStore(s => s.hideAmounts);
  const toggleHideAmounts = usePreferencesStore(s => s.toggleHideAmounts);
  return (
    <Card title="Appearance">
      <View style={styles.gap}>
        <SegmentedControl<ThemeMode>
          accessibilityLabel="Theme"
          value={themeMode}
          onChange={setThemeMode}
          options={[
            { value: 'system', label: 'System' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
        <View style={styles.between}>
          <AppText>Hide amounts</AppText>
          <Switch
            value={hideAmounts}
            onValueChange={toggleHideAmounts}
            accessibilityLabel="Hide amounts"
          />
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  gap: { gap: 12 },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
});
