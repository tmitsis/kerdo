import { useColorScheme } from 'react-native';
import { dark, light } from './colors';

export function useTheme() {
  const scheme = useColorScheme(); // 'dark' or 'light', from the phone's setting
  return scheme === 'dark' ? dark : light;
}