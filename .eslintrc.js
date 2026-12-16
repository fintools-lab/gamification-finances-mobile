module.exports = {
  root: true,
  extends: '@react-native',
  ignorePatterns: ['android/', 'ios/', 'vendor/', 'coverage/', 'node_modules/'],
  rules: {
    // Inline styles are fine for theme-driven values (colors come from useTheme).
    'react-native/no-inline-styles': 'off',
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
  },
};
