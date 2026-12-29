import { zodResolver } from '@hookform/resolvers/zod';
import React, { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';

import { AppText, Button, Card, TextField, type TextInputRef } from '@/components/ui';
import { toUserMessage } from '@/shared/errors';

import { useLogin } from '../api/authQueries';
import { loginSchema, type LoginForm as LoginValues } from '../model/loginSchema';

export interface LoginFormProps {
  /** Pre-filled email (the demo account in mock mode). */
  defaultEmail?: string;
}

/** Email + password; signs in and stores the session on success. */
export const LoginForm = ({ defaultEmail = '' }: LoginFormProps) => {
  const login = useLogin();
  const passwordRef = useRef<TextInputRef>(null);
  const { control, handleSubmit, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: defaultEmail, password: '' },
  });

  const handleSignIn = () => {
    handleSubmit(values => login.mutate(values))();
  };

  return (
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
            onSubmitEditing={handleSignIn}
            testID="login-password"
          />
        )}
      />
      {login.isError ? (
        <AppText color="errorText" accessibilityRole="alert">
          {toUserMessage(login.error)}
        </AppText>
      ) : null}
      <Button
        label="Sign in"
        onPress={handleSignIn}
        loading={login.isPending || formState.isSubmitting}
        testID="login-submit"
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  form: { gap: 16 },
});
