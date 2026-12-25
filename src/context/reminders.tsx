import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';

import { usePersistentState } from '@/hooks/use-persistent-state';
import { planAlerts } from '@/lib/alert-plan';
import {
  getAlertPermission,
  requestAlertPermission,
  syncAlerts,
  type AlertPermission,
} from '@/lib/alerts';
import {
  REMINDER_LOG_STORAGE_KEY,
  doneToday,
  markDone as logDone,
  parseLog,
  undoDone as logUndone,
  type ReminderLog,
} from '@/lib/reminder-log';
import {
  REMINDERS_STORAGE_KEY,
  createReminderId,
  parseReminders,
  type Reminder,
  type ReminderDraft,
} from '@/lib/reminders';

type RemindersContextType = {
  reminders: Reminder[];
  log: ReminderLog;
  /** False until saved reminders have been read, so screens do not flash "nothing here yet". */
  loaded: boolean;
  saveError: boolean;
  addReminder: (draft: ReminderDraft) => void;
  updateReminder: (id: string, draft: ReminderDraft) => void;
  deleteReminder: (id: string) => void;
  markDone: (id: string) => void;
  undoDone: (id: string) => void;
  alertPermission: AlertPermission;
  /** Shows the phone's "Allow notifications?" question. */
  enableAlerts: () => Promise<void>;
};

const RemindersContext = createContext<RemindersContextType | undefined>(undefined);

export function RemindersProvider({ children }: PropsWithChildren) {
  const remindersState = usePersistentState<Reminder[]>(REMINDERS_STORAGE_KEY, [], { parse: parseReminders });
  const logState = usePersistentState<ReminderLog>(REMINDER_LOG_STORAGE_KEY, {}, { parse: parseLog });
  const [alertPermission, setAlertPermission] = useState<AlertPermission>('unknown');
  // Bumped each time Bloom comes back to the front, to refresh alerts and the day.
  const [wakeCount, setWakeCount] = useState(0);

  const { value: reminders, setValue: setReminders } = remindersState;
  const { value: log, setValue: setLog } = logState;
  const loaded = remindersState.loaded && logState.loaded;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setWakeCount((count) => count + 1);
    });
    return () => subscription.remove();
  }, []);

  // Check the permission now, and again whenever Bloom is reopened: the person may have
  // changed it in the phone's own settings.
  useEffect(() => {
    let cancelled = false;
    getAlertPermission().then((permission) => {
      if (!cancelled) setAlertPermission(permission);
    });
    return () => {
      cancelled = true;
    };
  }, [wakeCount]);

  // Keep the phone's scheduled alerts matching the reminders and what has been done today.
  useEffect(() => {
    if (!loaded || alertPermission !== 'granted') return;

    const now = new Date();
    syncAlerts(planAlerts(reminders, new Set(Object.keys(doneToday(log, now))), now));
  }, [loaded, alertPermission, reminders, log, wakeCount]);

  const addReminder = useCallback(
    (draft: ReminderDraft) => setReminders((current) => [...current, { id: createReminderId(), ...draft }]),
    [setReminders],
  );

  const updateReminder = useCallback(
    (id: string, draft: ReminderDraft) =>
      setReminders((current) =>
        // Choosing a time replaces whatever an older version saved as text.
        current.map((reminder) => (reminder.id === id ? { id, ...draft } : reminder)),
      ),
    [setReminders],
  );

  const deleteReminder = useCallback(
    (id: string) => setReminders((current) => current.filter((reminder) => reminder.id !== id)),
    [setReminders],
  );

  const markDone = useCallback((id: string) => setLog((current) => logDone(current, id, new Date())), [setLog]);
  const undoDone = useCallback((id: string) => setLog((current) => logUndone(current, id, new Date())), [setLog]);

  const enableAlerts = useCallback(async () => {
    setAlertPermission(await requestAlertPermission());
  }, []);

  const value = useMemo<RemindersContextType>(
    () => ({
      reminders,
      log,
      loaded,
      saveError: remindersState.saveError || logState.saveError,
      addReminder,
      updateReminder,
      deleteReminder,
      markDone,
      undoDone,
      alertPermission,
      enableAlerts,
    }),
    [
      reminders,
      log,
      loaded,
      remindersState.saveError,
      logState.saveError,
      addReminder,
      updateReminder,
      deleteReminder,
      markDone,
      undoDone,
      alertPermission,
      enableAlerts,
    ],
  );

  return <RemindersContext.Provider value={value}>{children}</RemindersContext.Provider>;
}

export function useReminders() {
  const context = useContext(RemindersContext);

  if (!context) {
    throw new Error('useReminders must be used inside a RemindersProvider.');
  }

  return context;
}
