import { QueryClientProvider } from '@tanstack/react-query';
import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAppStateFocus } from '../hooks/useAppStateFocus';
import { RootNavigator } from '../navigation/RootNavigator';
import { ThemeProvider, useTheme } from '../theme';
import { createQueryClient } from './queryClient';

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
