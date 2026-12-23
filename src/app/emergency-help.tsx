import { router } from 'expo-router';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';

export default function EmergencyHelpScreen() {
  return (
    <Screen title="Emergency Help" subtitle="Get help quickly and safely." icon="emergency">
      <Button
        label="Call Family"
        icon="call"
        hint="Opens your family list so you can choose someone to call."
        onPress={() => router.push('/family')}
      />
    </Screen>
  );
}
