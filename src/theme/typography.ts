/**
 * Brand typography, same as the web: Hanken Grotesk for UI text and
 * JetBrains Mono for money/numbers. Files live in assets/fonts and are linked
 * with `npx react-native-asset`. Each weight is its own family name (the
 * PostScript name on iOS, the file name on Android) — don't combine these
 * with `fontWeight`, Android would fall back to the system font.
 */
export const fonts = {
  regular: 'HankenGrotesk-Regular',
  medium: 'HankenGrotesk-Medium',
  semibold: 'HankenGrotesk-SemiBold',
  bold: 'HankenGrotesk-Bold',
  mono: 'JetBrainsMono-Medium',
  monoBold: 'JetBrainsMono-Bold',
} as const;

export const textVariants = {
  display: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 38 },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 30 },
  heading: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16 },
  money: { fontFamily: fonts.mono, fontSize: 15, lineHeight: 20 },
  moneyLarge: { fontFamily: fonts.monoBold, fontSize: 30, lineHeight: 36 },
} as const;

export type TextVariant = keyof typeof textVariants;
