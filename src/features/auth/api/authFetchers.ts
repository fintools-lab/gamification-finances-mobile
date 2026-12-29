import {
  getApiAuthMe,
  postApiAuthLogin,
  postApiAuthLogout,
} from '@/api/generated/authentication/authentication';
import type { LoginRequest, UserProfile } from '@/api/types';
import { unwrap } from '@/api/unwrap';

/** Auth routes, through the client generated from the OpenAPI contract. */
export const authApi = {
  login: (body: LoginRequest) => unwrap(postApiAuthLogin(body)),
  logout: () => unwrap(postApiAuthLogout()),
  /** The profile is spread at the top level of the body (no `data`). */
  me: async (): Promise<UserProfile> => {
    const { success: _success, ...profile } = await unwrap(getApiAuthMe());
    return profile;
  },
};
