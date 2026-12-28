import { zodResolver } from '@hookform/resolvers/zod';
import React, { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { errorMessage } from '../api/errors';
import { env } from '../app/env';
import { AppText, Badge, Button, Card, Screen, TextField, type TextInputRef } from '../components';
import { loginSchema, useLogin, type LoginForm } from '../features/auth';

export const LoginScreen = () => {
  const login = useLogin();
  const passwordRef = useRef<TextInputRef>(null);
  const { control, handleSubmit, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: env.useMocks ? 'demo@fintools.dev' : '', password: '' },
  });

  const onSubmit = () => {
    handleSubmit(values => login.mutate(values))();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['top', 'bottom']}>
        <View style={styles.hero}>
          <AppText variant="display">🪙</AppText>
          <AppText variant="title" accessibilityRole="header">
            Level up your finances
          </AppText>
          <AppText color="mutedForeground">
            Log what you spend, keep your streak and earn XP for every peso you save.
          </AppText>
        </View>

        <Card style={styles.form}>
          <Controller
            control={control}
            name="email"
            render={({ field, fieldState }) => (
              <TextField
                label="Email"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="username"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                testID="login-email"
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <TextField
                ref={passwordRef}
                label="Password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={onSubmit}
                testID="login-password"
              />
            )}
          />
          {login.isError ? (
            <AppText color="errorText" accessibilityRole="alert">
              {errorMessage(login.error)}
            </AppText>
          ) : null}
          <Button
            label="Sign in"
            onPress={onSubmit}
            loading={login.isPending || formState.isSubmitting}
            testID="login-submit"
          />
        </Card>

        {env.useMocks ? (
          <View style={styles.center}>
            <Badge tone="xp" label="Demo mode · any password works" />
          </View>
        ) : null}
      </Screen>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { gap: 8, marginTop: 32, marginBottom: 8 },
  form: { gap: 16 },
  center: { alignItems: 'center' },
});
