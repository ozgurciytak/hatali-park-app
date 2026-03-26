import { TextStyle } from 'react-native';

export const Colors = {
  primary: '#0F75BC',
  primaryDark: '#0A5991',
  secondary: '#F5A623',
  background: '#FFFFFF',
  text: '#1C1C1E',
  textSecondary: '#6E6E73',
  error: '#FF3B30',
  success: '#34C759',
  border: '#E5E5EA',
  surface: '#F2F2F7',
  white: '#FFFFFF',
};

export const Spacing = {
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 32,
  xxl: 48,
};

type FontWeight = 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';

export const Typography = {
  h1: {
    fontFamily: 'Outfit-Bold',
    fontSize: 32,
    color: Colors.text,
  },
  h2: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 24,
    color: Colors.text,
  },
  h3: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 20,
    color: Colors.text,
  },
  body: {
    fontFamily: 'Outfit-Regular',
    fontSize: 16,
    color: Colors.text,
  },
  caption: {
    fontFamily: 'Outfit-Regular',
    fontSize: 12,
    color: Colors.textSecondary,
  },
  button: {
    fontFamily: 'Outfit-SemiBold',
    fontSize: 18,
  }
};
