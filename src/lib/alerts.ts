import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import type { PlannedAlert } from './alert-plan';

/**
 * The only file that talks to the phone's notification system. Everything about *which*
 * alerts to schedule lives in alert-plan.ts; this file just hands that plan to the phone.
 */

export type AlertPermission = 'unknown' | 'undetermined' | 'granted' | 'denied' | 'unsupported';

export const alertsSupported = true;

const CHANNEL_ID = 'reminders';

// When Bloom is open and an alert arrives, still show it (the phone hides it by default).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Android needs a "channel" for alerts. HIGH importance makes them pop up and make a sound. */
async function ensureChannel() {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 300, 200, 300],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

function toPermission(result: Notifications.NotificationPermissionsStatus): AlertPermission {
  if (result.granted) return 'granted';
  return result.canAskAgain ? 'undetermined' : 'denied';
}

export async function getAlertPermission(): Promise<AlertPermission> {
  try {
    return toPermission(await Notifications.getPermissionsAsync());
  } catch (error) {
    console.warn('Could not check alert permission:', error);
    return 'unknown';
  }
}

/** Shows the phone's own "Allow notifications?" question. */
export async function requestAlertPermission(): Promise<AlertPermission> {
  try {
    // On Android 13 and newer the question only appears once a channel exists.
    await ensureChannel();
    const result = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    return result.granted ? 'granted' : 'denied';
  } catch (error) {
    console.warn('Could not ask for alert permission:', error);
    return 'unknown';
  }
}

export function openPhoneSettings() {
  return Linking.openSettings();
}

// Changes are applied one at a time, in order, so two quick edits can never overlap
// and leave a half-finished schedule.
let queue: Promise<void> = Promise.resolve();

async function applyPlan(plan: PlannedAlert[]) {
  await ensureChannel();
  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const alert of plan) {
    const channelId = Platform.OS === 'android' ? CHANNEL_ID : undefined;

    try {
      await Notifications.scheduleNotificationAsync({
        identifier: alert.id,
        content: {
          title: alert.title,
          body: alert.body,
          sound: true,
          data: { reminderId: alert.reminderId },
        },
        trigger:
          alert.trigger.type === 'daily'
            ? {
                type: Notifications.SchedulableTriggerInputTypes.DAILY,
                hour: alert.trigger.hour,
                minute: alert.trigger.minute,
                channelId,
              }
            : {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: alert.trigger.date,
                channelId,
              },
      });
    } catch (error) {
      // One bad alert should never stop the rest from being scheduled.
      console.warn(`Could not schedule alert ${alert.id}:`, error);
    }
  }
}

/** Replaces everything Bloom has scheduled with exactly this plan. */
export function syncAlerts(plan: PlannedAlert[]) {
  queue = queue.then(() => applyPlan(plan)).catch((error) => console.warn('Could not update alerts:', error));
  return queue;
}
