import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  type Theme as NavTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useMemo } from 'react';

import { AddTransactionScreen } from '../screens/AddTransactionScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../theme';
import { linking } from './linking';
import { MainTabs } from './MainTabs';
import type { AppStackParamList, AuthStackParamList } from './types';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();

/**
 * Auth gate: the keychain is read once on launch (splash), then either the
 * auth stack or the app stack (tabs + modals) is mounted. Signing out swaps
 * the stacks, which also resets navigation state.
 */
export const RootNavigator = () => {
  const status = useAuthStore(s => s.status);
  const hydrate = useAuthStore(s => s.hydrate);
  const theme = useTheme();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const navTheme = useMemo<NavTheme>(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.card,
        text: theme.colors.foreground,
        border: theme.colors.border,
      },
    };
  }, [theme]);

  if (status === 'loading') return <SplashScreen />;

  return (
    <NavigationContainer theme={navTheme} linking={status === 'signedIn' ? linking : undefined}>
      {status === 'signedIn' ? (
        <AppStack.Navigator>
          <AppStack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
          <AppStack.Screen
            name="AddTransaction"
            component={AddTransactionScreen}
            options={{ presentation: 'modal', title: 'New transaction' }}
          />
        </AppStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
};
