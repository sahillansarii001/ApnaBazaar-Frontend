import { Platform, StyleSheet, type TextStyle } from 'react-native';

export const fontFamilies = {
  interRegular: 'Inter_400Regular',
  interMedium: 'Inter_500Medium',
  interSemiBold: 'Inter_600SemiBold',
  interBold: 'Inter_700Bold',
  hindiSemiBold: 'NotoSansDevanagari_600SemiBold',
  hindiBold: 'NotoSansDevanagari_700Bold',
  monoMedium: 'JetBrainsMono_500Medium',
  monoSemiBold: 'JetBrainsMono_600SemiBold',
} as const;

const tabularStyle: Pick<TextStyle, 'fontVariant'> = {
  fontVariant: ['tabular-nums'],
};

export const typography = StyleSheet.create({
  displayLg: {
    fontFamily: fontFamilies.interBold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  displayLgMobile: {
    fontFamily: fontFamilies.interBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  headlineLg: {
    fontFamily: fontFamilies.interBold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  headlineMd: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  titleLg: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.1,
  },
  titleMd: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyLg: {
    fontFamily: fontFamilies.interRegular,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyMd: {
    fontFamily: fontFamilies.interRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodySm: {
    fontFamily: fontFamilies.interRegular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  labelLg: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0.1,
  },
  labelMd: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  labelSm: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.3,
  },
  hindiBrand: {
    fontFamily: fontFamilies.hindiBold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: 0,
  },
  monoMd: {
    fontFamily: fontFamilies.monoMedium,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.2,
    ...(Platform.OS === 'web' ? {} : tabularStyle),
  },
  tabular: tabularStyle,
});
