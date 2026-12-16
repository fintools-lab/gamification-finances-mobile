module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // zod v4 ships `export * as ns from` syntax that Metro doesn't transform by default.
  plugins: ['@babel/plugin-transform-export-namespace-from'],
};
