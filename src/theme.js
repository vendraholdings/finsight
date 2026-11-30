import { Platform } from 'react-native';

// Vendra Holdings brand language (vendraholdings.com): warm ivory surfaces,
// charcoal ink, bronze accents, burgundy negatives, sage positives,
// serif display headings with tracked uppercase labels.
export const colors = {
  bg: '#F5EFE5', // page ivory
  card: '#FBF6EE', // panel cream
  separator: 'rgba(26,22,14,0.16)',
  text: '#101418', // ink
  dim: '#5C564B', // secondary ink
  faint: '#8D8577', // tertiary ink
  chevron: '#B5AC9C',
  black: '#101418', // primary (ink) buttons
  grayFill: '#EAE1D1', // soft fills / secondary buttons
  green: '#5B7F5C', // sage — income / good
  red: '#8B2C3A', // burgundy — expense / bad
  orange: '#B07A2A', // deep gold — warnings
  blue: '#2C3E50', // steel — chart highlight
  purple: '#B08D57', // bronze — brand accent
};

export const fonts = {
  display: Platform.select({ ios: 'Georgia', android: 'serif' }),
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 16,
  xl: 24,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const cardShadow = {
  shadowColor: '#1A160E',
  shadowOpacity: 0.12,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
};
