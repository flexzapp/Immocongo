import React, { createContext, useContext, useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import {
  ColorTokens,
  Density,
  darkColors,
  density as densityScale,
  fonts,
  lightColors,
  radius,
  shadow,
} from './tokens';

export interface Theme {
  colors: ColorTokens;
  radius: typeof radius;
  fonts: typeof fonts;
  shadow: typeof shadow;
  space: (typeof densityScale)[Density];
  dark: boolean;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const dark = useAppStore((s) => s.dark);
  const dens = useAppStore((s) => s.density);

  const theme = useMemo<Theme>(
    () => ({
      colors: dark ? darkColors : lightColors,
      radius,
      fonts,
      shadow,
      space: densityScale[dens],
      dark,
    }),
    [dark, dens],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const t = useContext(ThemeContext);
  if (!t) throw new Error('useTheme must be used inside ThemeProvider');
  return t;
}
