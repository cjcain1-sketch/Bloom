import Constants from 'expo-constants';
import { useState } from 'react';

import { AlertsCard } from '@/components/alerts-card';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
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

type OnOff = 'on' | 'off';
const onOffOptions: { value: OnOff; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'on', label: 'On' },
];

export default function SettingsScreen() {
  const { textSize, appearance, setTextSize, setAppearance, practiceMode, setPracticeMode, resetPractice } =
    useSettings();
  const [practiceMessage, setPracticeMessage] = useState<string | null>(null);

  const changePractice = async (value: OnOff) => {
    const ok = await setPracticeMode(value === 'on');
    setPracticeMessage(ok ? null : 'Bloom could not get practice information ready. Nothing was changed.');
  };

  const reset = async () => {
    const ok = await resetPractice();
    setPracticeMessage(ok ? 'Practice information was reset.' : 'Bloom could not reset the practice information.');
  };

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

      <StaggeredCard delay={280}>
        <Card>
          <AppText variant="heading">Practice Mode, for helpers</AppText>
          <AppText color="textSecondary">
            For showing Bloom to someone. It uses made-up information, leaves your own information alone,
            and never places a phone call.
          </AppText>
          <OptionGroup<OnOff>
            label="Practice Mode"
            options={onOffOptions}
            value={practiceMode ? 'on' : 'off'}
            onChange={changePractice}
            horizontal
          />
          {practiceMode ? (
            <Button
              label="Reset Practice Information"
              icon="undo"
              variant="secondary"
              hint="Brings back the made-up family, reminders and medical details, and forgets what was ticked off."
              onPress={reset}
            />
          ) : null}
          {practiceMessage ? (
            <AppText accessibilityLiveRegion="polite" color={practiceMessage.startsWith('Practice') ? 'textSecondary' : 'dangerText'}>
              {practiceMessage}
            </AppText>
          ) : null}
        </Card>
      </StaggeredCard>
    </Screen>
  );
}
