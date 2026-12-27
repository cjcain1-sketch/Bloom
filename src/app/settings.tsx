import Constants from 'expo-constants';

import { AlertsCard } from '@/components/alerts-card';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { OptionGroup } from '@/components/ui/option-group';
import { Screen } from '@/components/ui/screen';
import { StaggeredCard } from '@/components/ui/staggered-card';
import { TextSizes, type AppearanceMode, type TextSize } from '@/constants/theme';
import { useSettings } from '@/context/settings';

const textSizeOptions = (Object.keys(TextSizes) as TextSize[]).map((value) => ({
  value,
  label: TextSizes[value].label,
}));

const appearanceOptions: { value: AppearanceMode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { textSize, appearance, setTextSize, setAppearance } = useSettings();

  return (
    <Screen title="Settings" subtitle="Make Bloom easier to read." icon="settings">
      <StaggeredCard>
        <Card>
          <AppText variant="heading">Text Size</AppText>
          <OptionGroup label="Text size" options={textSizeOptions} value={textSize} onChange={setTextSize} />
        </Card>
      </StaggeredCard>

      <StaggeredCard delay={70}>
        <Card>
          <AppText variant="heading">Colours</AppText>
          <OptionGroup
            label="Colours"
            options={appearanceOptions}
            value={appearance}
            onChange={setAppearance}
          />
        </Card>
      </StaggeredCard>

      <StaggeredCard delay={140}>
        <AlertsCard showWhenOn />
      </StaggeredCard>

      <StaggeredCard delay={210}>
        <Card>
          <AppText variant="heading">About Bloom</AppText>
          <AppText color="textSecondary">
            Version {Constants.expoConfig?.version ?? '1.0.0'}. Your information stays on this device.
          </AppText>
        </Card>
      </StaggeredCard>
    </Screen>
  );
}
