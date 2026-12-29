module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // zod v4 ships `export * as ns from` syntax that Metro doesn't transform by default.
    '@babel/plugin-transform-export-namespace-from',
    // `@/…` = `src/…`, same alias as the web app (mirrored in tsconfig.json `paths`).
    ['module-resolver', { root: ['./'], alias: { '@': './src' } }],
  ],
};
