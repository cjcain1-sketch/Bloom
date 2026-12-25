import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useReminders } from '@/context/reminders';
import { openPhoneSettings } from '@/lib/alerts';

type AlertsCardProps = {
  /** Also show a short "alerts are on" message. Settings does; other screens only speak up when something needs fixing. */
  showWhenOn?: boolean;
};

/**
 * Explains, in plain words, whether Bloom can alert the person, and gives the one button
 * that fixes it. Shows nothing where alerts are not possible (the web) or not yet known.
 */
export function AlertsCard({ showWhenOn = false }: AlertsCardProps) {
  const { alertPermission, enableAlerts } = useReminders();

  if (alertPermission === 'granted') {
    if (!showWhenOn) return null;

    return (
      <Card>
        <AppText variant="heading">Reminder Alerts</AppText>
        <AppText>Alerts are on. Your phone will alert you at each reminder time.</AppText>
      </Card>
    );
  }

  if (alertPermission === 'undetermined') {
    return (
      <Card>
        <AppText variant="heading">Get Alerts</AppText>
        <AppText>
          Bloom can alert you when a reminder is due, even when the app is closed. Your phone will ask
          for permission. Please choose Allow.
        </AppText>
        <Button
          label="Turn On Alerts"
          icon="bell"
          hint="Your phone will ask if Bloom can send you alerts."
          onPress={enableAlerts}
        />
      </Card>
    );
  }

  if (alertPermission === 'denied') {
    return (
      <Card>
        <AppText variant="heading">Alerts Are Off</AppText>
        <AppText>
          Bloom cannot alert you right now. To fix this, open your phone's settings and allow
          notifications for Bloom.
        </AppText>
        <Button
          label="Open Phone Settings"
          icon="settings"
          hint="Opens your phone's settings for Bloom."
          onPress={openPhoneSettings}
        />
      </Card>
    );
  }

  return null;
}
