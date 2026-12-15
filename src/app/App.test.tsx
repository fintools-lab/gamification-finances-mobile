import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import React from 'react';

import { resetMockDb } from '../api/mocks/server';
import { useAuthStore } from '../store/authStore';
import { App } from './App';

/**
 * Smoke test of the whole app in mock mode: auth gate → login form
 * validation → sign in → dashboard → tabs → add a transaction.
 */
describe('App (mock mode)', () => {
  beforeEach(async () => {
    resetMockDb();
    await useAuthStore.getState().signOut();
    useAuthStore.setState({ status: 'loading' });
  });

  it('logs in, browses the tabs and adds a transaction', async () => {
    await render(<App />);

    // Auth stack
    const submit = await screen.findByTestId('login-submit');
    await fireEvent.press(submit);
    expect(await screen.findByText('Password is required')).toBeTruthy();

    await fireEvent.changeText(screen.getByTestId('login-password'), 'secret');
    await fireEvent.press(submit);

    // Dashboard
    expect(await screen.findByText('Total balance')).toBeTruthy();
    expect(await screen.findByText('Hi, Demo 👋')).toBeTruthy();
    expect(await screen.findByText('Walmart')).toBeTruthy();
    expect(screen.getAllByText(/Lv\. \d+/).length).toBeGreaterThan(0);

    // Tabs
    await fireEvent.press(screen.getByTestId('tab-Budgets'));
    expect(await screen.findByTestId('budget-current')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-Goals'));
    expect(await screen.findByText(/Fondo de emergencia/)).toBeTruthy();

    await fireEvent.press(screen.getByTestId('tab-Transactions'));
    await fireEvent.press(await screen.findByTestId('transactions-add'));

    // Add transaction modal
    await fireEvent.changeText(await screen.findByTestId('tx-amount'), '99.90');
    await fireEvent.changeText(screen.getByTestId('tx-vendor'), 'Tacos El Güero');
    await fireEvent.press(screen.getByTestId('tx-submit'));

    expect(await screen.findByText('Tacos El Güero')).toBeTruthy();
  });

  it('shows the login screen again after signing out', async () => {
    await useAuthStore.getState().signIn('mock-jwt-token', null);
    await render(<App />);

    await fireEvent.press(await screen.findByTestId('tab-Profile'));
    await fireEvent.press(await screen.findByTestId('profile-signout'));

    await waitFor(() => expect(screen.getByTestId('login-submit')).toBeTruthy());
  });
});
