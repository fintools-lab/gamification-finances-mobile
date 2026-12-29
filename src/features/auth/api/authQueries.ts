import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/api/query-keys';
import { useAuthStore } from '../store/authStore';
import { authApi } from './authFetchers';
import type { LoginForm } from '../model/loginSchema';

export const useLogin = () => {
  const signIn = useAuthStore(s => s.signIn);
  return useMutation({
    mutationFn: (form: LoginForm) => authApi.login(form),
    onSuccess: res => signIn(res.token, res.user),
  });
};

/** The signed-in user's profile; also validates the stored token on launch. */
export const useSessionUser = () => {
  const signedIn = useAuthStore(s => s.status === 'signedIn');
  return useQuery({ queryKey: queryKeys.user.me(), queryFn: authApi.me, enabled: signedIn });
};

export const useLogout = () => {
  const signOut = useAuthStore(s => s.signOut);
  const qc = useQueryClient();
  return useMutation({
    // Best effort: blacklist the token server-side, sign out locally regardless.
    mutationFn: () => authApi.logout().catch(() => undefined),
    onSettled: async () => {
      await signOut();
      qc.clear();
    },
  });
};
