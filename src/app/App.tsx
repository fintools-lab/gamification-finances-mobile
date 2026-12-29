import { QueryClientProvider } from '@tanstack/react-query';
import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { setUnauthorizedHandler } from '@/config/session';
import { useAuthStore } from '@/features/auth';
import { useAppStateFocus } from '@/shared/hooks/useAppStateFocus';
import { ThemeProvider, useTheme } from '@/shared/theme';

import { RootNavigator } from './navigation/RootNavigator';
import { createQueryClient } from './queryClient';

// The API rejected our token (expired, revoked, signed in elsewhere): sign out.
setUnauthorizedHandler(() => {
  useAuthStore.getState().signOut();
});

const ThemedStatusBar = () => {
  const { dark } = useTheme();
  return <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />;
};

export const App = () => {
  const [queryClient] = useState(createQueryClient);
  useAppStateFocus();
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ThemedStatusBar />
          <RootNavigator />
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};

export default App;
