// Keys read from .env by react-native-config (see .env.example).
declare module 'react-native-config' {
  export interface NativeConfig {
    API_BASE_URL?: string;
    USE_MOCKS?: string;
    APP_ENV?: string;
  }
  export const Config: NativeConfig;
  export default Config;
}
