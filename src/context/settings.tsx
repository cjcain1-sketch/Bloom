import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { Colors, TextSizes, type AppearanceMode, type TextSize, type Theme } from '@/constants/theme';
import { PracticeScopeContext } from '@/context/practice-scope';
import { usePersistentState } from '@/hooks/use-persistent-state';
import { seedPracticeData } from '@/lib/practice';
import { secureStorage } from '@/lib/secure-storage';

type StoredSettings = {
  appearance: AppearanceMode;
  textSize: TextSize;
  /** On while someone is trying Bloom with made-up information. */
  practiceMode: boolean;
};

type SettingsContextType = StoredSettings & {
  theme: Theme;
  /** Multiplier applied to every text style. */
  textScale: number;
  setAppearance: (appearance: AppearanceMode) => void;
  setTextSize: (textSize: TextSize) => void;
  /** Starts or stops Practice Mode. Resolves to false, changing nothing, if practice information could not be prepared. */
  setPracticeMode: (on: boolean) => Promise<boolean>;
  /** Replaces the practice information with a fresh sample. Resolves to false if that failed. */
  resetPractice: () => Promise<boolean>;
};

const SETTINGS_STORAGE_KEY = '@bloom:settings';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

function parseSettings(raw: unknown): StoredSettings | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const { appearance, textSize, practiceMode } = raw as Partial<StoredSettings>;

  return {
    appearance: appearance && appearance in Colors ? appearance : 'light',
    textSize: textSize && textSize in TextSizes ? textSize : 'large',
    practiceMode: practiceMode === true,
  };
}

export function SettingsProvider({ children }: PropsWithChildren) {
  // On first launch, start from the phone's own light/dark setting.
  const systemScheme = useColorScheme();

  const { value, setValue, loaded } = usePersistentState<StoredSettings>(
    SETTINGS_STORAGE_KEY,
    { appearance: systemScheme === 'dark' ? 'dark' : 'light', textSize: 'large', practiceMode: false },
    // Text size and colours are the same in Practice Mode, so settings are never kept apart.
    { parse: parseSettings, scoped: false },
  );
  const [practiceVersion, setPracticeVersion] = useState(0);

  const prepareSample = useCallback(async () => {
    try {
      await seedPracticeData(AsyncStorage, secureStorage);
      return true;
    } catch (error) {
      console.warn('Could not prepare practice information:', error);
      return false;
    }
  }, []);

  const contextValue = useMemo<SettingsContextType>(
    () => ({
      ...value,
      theme: Colors[value.appearance],
      textScale: TextSizes[value.textSize].scale,
      setAppearance: (appearance) => setValue((current) => ({ ...current, appearance })),
      setTextSize: (textSize) => setValue((current) => ({ ...current, textSize })),
      setPracticeMode: async (on) => {
        // Fresh sample information is ready before Practice Mode starts, so it never shows empty.
        if (on && !(await prepareSample())) return false;
        setValue((current) => ({ ...current, practiceMode: on }));
        return true;
      },
      resetPractice: async () => {
        if (!(await prepareSample())) return false;
        setPracticeVersion((version) => version + 1);
        return true;
      },
    }),
    [value, setValue, prepareSample],
  );

  const scope = useMemo(() => ({ practice: value.practiceMode, version: practiceVersion }), [value.practiceMode, practiceVersion]);

  // Wait until we know whether Practice Mode is on, so real information is never read by mistake.
  if (!loaded) return null;

  return (
    <SettingsContext.Provider value={contextValue}>
      <PracticeScopeContext.Provider value={scope}>{children}</PracticeScopeContext.Provider>
    </SettingsContext.Provider>
  );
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
