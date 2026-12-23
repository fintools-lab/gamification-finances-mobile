module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['<rootDir>/jest/setup.tsx'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/', '/vendor/'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*|lucide-react-native|@fintools-lab)/)',
  ],
};
