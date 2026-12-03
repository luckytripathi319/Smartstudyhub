import { StudyTask } from '../types/study';

export type BrowserNotificationPermission =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

export function getBrowserNotificationPermission(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission as BrowserNotificationPermission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await window.Notification.requestPermission();
    return result as BrowserNotificationPermission;
  } catch {
    return window.Notification.permission as BrowserNotificationPermission;
  }
}

export function triggerBrowserStudyNotification(
  title: string,
  body: string,
  tag?: string
): boolean {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (window.Notification.permission !== 'granted') {
    return false;
  }
  try {
    const notif = new window.Notification(title, {
      body,
      tag: tag || `smartstudy-${Date.now()}`,
      requireInteraction: false,
    });
    notif.onclick = () => {
      window.focus();
      notif.close();
    };
    return true;
  } catch {
    return false;
  }
}

/**
 * Pure helper (unit-testable in Node) to check which scheduled StudyTasks are currently due
 * for a reminder notification and have not yet been notified.
 */
export function findDueStudyTasksForNotification(
  tasks: StudyTask[],
  nowDateStr: string, // YYYY-MM-DD
  nowTimeStr: string, // HH:MM (24-hour)
  alreadyNotifiedTaskIds: Set<string>
): StudyTask[] {
  return tasks.filter((task) => {
    if (task.completed) return false;
    if (task.reminderEnabled === false) return false;
    if (alreadyNotifiedTaskIds.has(task.id)) return false;

    // If task is overdue from an earlier date or due today
    if (task.dueDate < nowDateStr) {
      return true;
    }
    if (task.dueDate === nowDateStr) {
      // If dueTime is specified (e.g. "17:00"), alert once nowTimeStr >= dueTime
      if (task.dueTime && task.dueTime.trim() !== '') {
        return nowTimeStr >= task.dueTime.trim();
      }
      // If no specific dueTime is set on a task due today, it is due for today's study session
      return true;
    }
    return false;
  });
}
