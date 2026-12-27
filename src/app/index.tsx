import { router } from 'expo-router';

import { AlertsCard } from '@/components/alerts-card';
import { TodayCard } from '@/components/today-card';
import { Button, type ButtonVariant } from '@/components/ui/button';
import type { IconName } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { StaggeredCard } from '@/components/ui/staggered-card';
import { useReminders } from '@/context/reminders';

type HomeAction = {
  label: string;
  hint: string;
  icon: IconName;
  variant: ButtonVariant;
  route: '/family' | '/reminders' | '/medical-information' | '/settings' | '/emergency-help';
};

const actions: HomeAction[] = [
  {
    label: 'Call Family',
    hint: 'Choose a family member to call.',
    icon: 'call',
    variant: 'primary',
    route: '/family',
  },
  {
    label: 'Reminders',
    hint: 'See and change your reminders.',
    icon: 'calendar',
    variant: 'secondary',
    route: '/reminders',
  },
  {
    label: 'Medical Information',
    hint: 'See and change your medical details.',
    icon: 'heart',
    variant: 'secondary',
    route: '/medical-information',
  },
  {
    label: 'Settings',
    hint: 'Change text size and colours.',
    icon: 'settings',
    variant: 'secondary',
    route: '/settings',
  },
  {
    label: 'Emergency',
    hint: 'Get help right away.',
    icon: 'emergency',
    variant: 'danger',
    route: '/emergency-help',
  },
];

function getGreeting(date: Date) {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const { reminders } = useReminders();
  const hasTimedReminders = reminders.some((reminder) => reminder.hour !== null);
  const now = new Date();
  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Screen
      title="Bloom"
      subtitle={`${getGreeting(now)}. Today is ${dateLabel}.`}
      icon="leaf"
      back={false}
      centered
      hero>
      {/* Only speak up about alerts when there is something to be alerted about. */}
      {hasTimedReminders ? <AlertsCard /> : null}
      <TodayCard />

      {actions.map((action, index) => (
        <StaggeredCard key={action.label} delay={index * 70}>
          <Button
            label={action.label}
            hint={action.hint}
            icon={action.icon}
            variant={action.variant}
            onPress={() => router.push(action.route)}
          />
        </StaggeredCard>
      ))}
    </Screen>
  );
}
