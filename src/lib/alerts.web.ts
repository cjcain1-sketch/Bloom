import type { PlannedAlert } from './alert-plan';

/**
 * Phone alerts do not exist in a web browser, so on the web Bloom still works (you can add
 * reminders and mark them done) but nothing is scheduled. Same exports as alerts.ts.
 */

export type AlertPermission = 'unknown' | 'undetermined' | 'granted' | 'denied' | 'unsupported';

export const alertsSupported = false;

export async function getAlertPermission(): Promise<AlertPermission> {
  return 'unsupported';
}

export async function requestAlertPermission(): Promise<AlertPermission> {
  return 'unsupported';
}

export async function openPhoneSettings() {}

export async function syncAlerts(_plan: PlannedAlert[]) {}
