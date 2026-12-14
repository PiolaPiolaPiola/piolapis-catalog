import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { buildTheme } from './theme';
import { palettes, type Mode, type Palette } from './palettes';

const STORAGE_KEY = 'piolapis.mode';

interface ColorModeValue {
  mode: Mode;
  palette: Palette;
  toggle: () => void;
}

const ColorModeContext = createContext<ColorModeValue | null>(null);

function initialMode(): Mode {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

export function ColorModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(initialMode);

  const value = useMemo<ColorModeValue>(
    () => ({
      mode,
      palette: palettes[mode],
      toggle: () => {
        const next: Mode = mode === 'light' ? 'dark' : 'light';
        localStorage.setItem(STORAGE_KEY, next);
        setMode(next);
      },
    }),
    [mode]
  );

  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export function useColorMode(): ColorModeValue {
  const value = useContext(ColorModeContext);
  if (!value) throw new Error('useColorMode must be used inside ColorModeProvider');
  return value;
}
