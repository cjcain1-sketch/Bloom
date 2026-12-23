import { createContext, useContext, useMemo, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { Colors, TextSizes, type AppearanceMode, type TextSize, type Theme } from '@/constants/theme';
import { usePersistentState } from '@/hooks/use-persistent-state';

type StoredSettings = {
  appearance: AppearanceMode;
  textSize: TextSize;
};

type SettingsContextType = StoredSettings & {
  theme: Theme;
  /** Multiplier applied to every text style. */
  textScale: number;
  setAppearance: (appearance: AppearanceMode) => void;
  setTextSize: (textSize: TextSize) => void;
};

const SETTINGS_STORAGE_KEY = '@bloom:settings';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

function parseSettings(raw: unknown): StoredSettings | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const { appearance, textSize } = raw as Partial<StoredSettings>;

  return {
    appearance: appearance && appearance in Colors ? appearance : 'light',
    textSize: textSize && textSize in TextSizes ? textSize : 'large',
  };
}

export function SettingsProvider({ children }: PropsWithChildren) {
  // On first launch, start from the phone's own light/dark setting.
  const systemScheme = useColorScheme();

  const { value, setValue } = usePersistentState<StoredSettings>(
    SETTINGS_STORAGE_KEY,
    { appearance: systemScheme === 'dark' ? 'dark' : 'light', textSize: 'large' },
    { parse: parseSettings },
  );

  const contextValue = useMemo<SettingsContextType>(
    () => ({
      ...value,
      theme: Colors[value.appearance],
      textScale: TextSizes[value.textSize].scale,
      setAppearance: (appearance) => setValue((current) => ({ ...current, appearance })),
      setTextSize: (textSize) => setValue((current) => ({ ...current, textSize })),
    }),
    [value, setValue],
  );

  return <SettingsContext.Provider value={contextValue}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error('useSettings must be used inside a SettingsProvider.');
  }

  return context;
}

export function useTheme() {
  return useSettings().theme;
}
