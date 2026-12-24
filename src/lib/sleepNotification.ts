// 취침 준비 알림 — 취침 30분 전에 매일 울린다. (웹은 sleepNotification.web.ts)
import * as Notifications from 'expo-notifications';
import { computeNotifTime } from '../components/home/homeConstants';

/** 이 플랫폼에서 알림이 실제로 울리는지 */
export const BEDTIME_REMINDER_SUPPORTED = true;

/** 이전 알림(prevNotifId)을 지우고 새로 예약. 예약한 알림 id(실패 시 null)를 돌려준다. */
export async function scheduleBedtimeReminder(bedTime: string, prevNotifId: string | null): Promise<string | null> {
  if (prevNotifId) {
    await Notifications.cancelScheduledNotificationAsync(prevNotifId).catch(() => {});
  }
  const [h, m] = computeNotifTime(bedTime).split(':').map(Number);
  try {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: '🌙 수면 준비 시간',
        body: '이제 스마트폰을 내려놓고 방해금지 모드를 켤 시간이에요. 🌙',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        hour: h,
        minute: m,
        repeats: true,
      },
    });
  } catch {
    return null; // 알림 권한이 없거나 쓸 수 없는 환경
  }
}
