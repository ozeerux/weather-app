import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { G, type Lang } from './copy';
import { dayMood, Game, ringTimes } from './game';
import type { Forecast } from './weather';

const on = Platform.OS !== 'web';
if (on) Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });

const channel = () => Platform.OS === 'android' ? Notifications.setNotificationChannelAsync('nightly', { name: 'Nightly packing', importance: Notifications.AndroidImportance.HIGH }) : null;
export async function allowReminders() {
  if (!on) return true;
  await channel(); // Android 13+ only shows the question once a channel exists
  const p = await Notifications.getPermissionsAsync();
  return p.granted || (await Notifications.requestPermissionsAsync()).granted;
}

let queue = Promise.resolve();
/** Replaces every planned reminder. Runs one at a time so two quick changes cannot leave doubles behind. */
export function planReminders(g: Game, f: Forecast | null, lang: Lang) {
  if (!on) return;
  queue = queue.then(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!g.remind) return;
    await channel();
    const rings = ringTimes(g, new Date());
    for (let i = 0; i < rings.length; i++) {
      const day = f?.days.find(d => d.date === rings[i].target);
      await Notifications.scheduleNotificationAsync({
        content: { title: i === 0 && g.streak > 0 ? G.ringStreak(g.streak + 1, lang) : G.ringTitle[lang], body: day ? G.ringFor[dayMood(day)][lang] : G.ringPlain[lang], data: { open: 'pack' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: rings[i].at, channelId: 'nightly' },
      });
    }
  }).catch(() => {});
}

/** Calls back when the app was opened, or brought back, by tapping a reminder. */
export function onReminderTap(cb: () => void) {
  if (!on) return () => {};
  const hit = (r: Notifications.NotificationResponse | null) => { if (r?.notification.request.content.data?.open === 'pack') { cb(); Notifications.clearLastNotificationResponse(); } };
  hit(Notifications.getLastNotificationResponse());
  const sub = Notifications.addNotificationResponseReceivedListener(hit);
  return () => sub.remove();
}
