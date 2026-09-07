import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { Colors, TextSizeScale, type AppearanceMode, type TextSize } from '@/constants/theme';

type SettingsContextType = {
  appearance: AppearanceMode;
  textSize: TextSize;
  appearanceLabel: string;
  textSizeLabel: string;
  theme: (typeof Colors.light) | (typeof Colors.dark);
  textScale: number;
  cycleAppearance: () => void;
  cycleTextSize: () => void;
};

const appearanceOrder: AppearanceMode[] = ['light', 'dark'];
const textSizeOrder: TextSize[] = ['small', 'medium', 'large'];

const labels = {
  appearance: {
    light: '☀️ Light Mode',
    dark: '🌙 Dark Mode',
  },
  textSize: {
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
  },
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: PropsWithChildren) {
  const [appearance, setAppearance] = useState<AppearanceMode>('light');
  const [textSize, setTextSize] = useState<TextSize>('large');

  const cycleAppearance = () => {
    setAppearance((current) => {
      const nextIndex = (appearanceOrder.indexOf(current) + 1) % appearanceOrder.length;
      return appearanceOrder[nextIndex];
    });
  };

  const cycleTextSize = () => {
    setTextSize((current) => {
      const nextIndex = (textSizeOrder.indexOf(current) + 1) % textSizeOrder.length;
      return textSizeOrder[nextIndex];
    });
  };

  const value = useMemo(
    () => ({
      appearance,
      textSize,
      appearanceLabel: labels.appearance[appearance],
      textSizeLabel: labels.textSize[textSize],
      theme: Colors[appearance],
      textScale: TextSizeScale[textSize],
      cycleAppearance,
      cycleTextSize,
    }),
    [appearance, textSize],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within SettingsProvider');
  }
  return context;
}
