import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Forecast } from '../weather';
import type { Page } from './prefs';
import { type Kind, dayKind } from './toHome';

const ASK: Record<Kind, string> = { clear: 'His fur is full of knots. Comb him?', cloud: 'His fur is full of knots. Comb him?', rain: 'He is soaked from today’s rain. Dry him off?', storm: 'He is soaked and full of static. Dry him off?', snow: 'He is still covered in snow. Brush it off?', heat: 'What a hot day. Fan him a little?', smog: 'He is full of smog dust. Wash him?' };
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }) });
const channel = () => Platform.OS === 'android' ? Notifications.setNotificationChannelAsync('care', { name: 'Daily care', importance: Notifications.AndroidImportance.HIGH }) : null;
export async function allowed() {
  await channel(); // Android 13+ only asks once a channel exists
  return (await Notifications.getPermissionsAsync()).granted || (await Notifications.requestPermissionsAsync()).granted;
}
const pad = (n: number) => String(n).padStart(2, '0'), key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** The next seven ring times. Tonight is skipped when he was already looked after. */
export function rings(page: Page, now: Date) {
  const m = /^(\d\d):(\d\d)$/.exec(page.remind ?? ''); if (!m) return [];
  return Array.from({ length: 8 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, +m[1], +m[2])).filter(d => +d > +now && key(new Date(+d - 4 * 36e5)) !== page.brush?.last).slice(0, 7);
}
let queue = Promise.resolve();
export function plan(page: Page, f: Forecast | null) {
  queue = queue.then(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const at = rings(page, new Date()); if (!at.length) return;
    await channel();
    for (const date of at) {
      const day = f?.days.find(d => d.date === key(date));
      await Notifications.scheduleNotificationAsync({ content: { title: 'Badal needs you', body: day ? ASK[dayKind(day)] : 'A minute of care, and he tells you tomorrow.', data: { open: 'care' } }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'care' } });
    }
  }).catch(() => {});
}
export function onTap(cb: () => void) {
  const hit = (r: Notifications.NotificationResponse | null) => { if (r?.notification.request.content.data?.open === 'care') { cb(); Notifications.clearLastNotificationResponse(); } };
  hit(Notifications.getLastNotificationResponse());
  const s = Notifications.addNotificationResponseReceivedListener(hit);
  return () => s.remove();
}
