// Fonts in assets/fonts are linked into the native projects with
// `npx react-native-asset` (copies them to android/app/src/main/assets/fonts
// and registers them in the Xcode project + Info.plist UIAppFonts).
module.exports = {
  project: {
    ios: {},
    android: {},
  },
  assets: ['./assets/fonts'],
};
