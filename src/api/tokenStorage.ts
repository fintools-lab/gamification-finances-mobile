import * as Keychain from 'react-native-keychain';

/** Keychain "service" the JWT is stored under. */
const SERVICE = 'gamification-finances.auth';
const USERNAME = 'jwt';

/**
 * JWT storage in the iOS Keychain / Android Keystore — never AsyncStorage.
 * Readable only after first unlock, never synced to iCloud.
 */
export const tokenStorage = {
  async get(): Promise<string | null> {
    try {
      const creds = await Keychain.getGenericPassword({ service: SERVICE });
      return creds ? creds.password : null;
    } catch {
      return null;
    }
  },
  async set(token: string): Promise<void> {
    await Keychain.setGenericPassword(USERNAME, token, {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  },
  async clear(): Promise<void> {
    await Keychain.resetGenericPassword({ service: SERVICE });
  },
};
