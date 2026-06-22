import { Dimensions, PixelRatio, Platform } from 'react-native';

export const font = {
  regular: 'Inter-Regular',
  bold: 'Inter-Bold',
  semiBold: 'Inter-SemiBold',
  medium: 'Inter-Medium',
  light: 'Inter-Light',
  extraLight: 'Inter-ExtraLight',
  extraBold: 'Inter-ExtraBold',
};

const BASE_WIDTH = 390; // Reference screen (iPhone 13)
const MAX_FONT_SCALE = 1; // Prevent user font settings from breaking UI

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Detect tablet (works for Android + iPad)
const isTablet = SCREEN_WIDTH >= 600 || (SCREEN_WIDTH / SCREEN_HEIGHT) < 0.75;

export function responsiveFont(size: number) {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  const userFontScale = PixelRatio.getFontScale();
  const safeFontScale = Math.min(userFontScale, MAX_FONT_SCALE);

  let scaledSize = size * scale * safeFontScale;

  // Tablet adjustment (reduce scaling multiplier to avoid giant fonts)
  if (isTablet) {
    scaledSize = size * (scale * 0.6); 
  }

  // Clamp to avoid extremes
  const min = size * 0.9;
  const max = size * (isTablet ? 1.6 : 1.3);

  scaledSize = Math.max(min, Math.min(scaledSize, max));

  return Math.round(PixelRatio.roundToNearestPixel(scaledSize));
}

export const fontSize = {
  little: responsiveFont(8),
  verySmall: responsiveFont(9),
  smallest: responsiveFont(10),
  mediumSmall: responsiveFont(11),
  small: responsiveFont(12),
  normal: responsiveFont(13),
  average: responsiveFont(14),
  size15: responsiveFont(15),
  medium: responsiveFont(16),
  size17: responsiveFont(17),
  large: responsiveFont(18),
  size19: responsiveFont(19),
  veryLarge: responsiveFont(20),
  size21: responsiveFont(21),
  ultraLarge: responsiveFont(22),
  size24: responsiveFont(24),
  largest: responsiveFont(25),
  size26: responsiveFont(26),
  size28: responsiveFont(28),
  xLarge: responsiveFont(30),
  size31: responsiveFont(31),
  size31_47: responsiveFont(31.47),
  size32: responsiveFont(32),
  size33: responsiveFont(33),
  size36: responsiveFont(36),
  size38: responsiveFont(38),
  size40: responsiveFont(40),
  size48: responsiveFont(48),
};
