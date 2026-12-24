// 웹: 브라우저를 닫으면 예약 알림이 울리지 않으므로 예약하지 않는다. 시간 기록만 저장된다.
export const BEDTIME_REMINDER_SUPPORTED = false;

export async function scheduleBedtimeReminder(_bedTime: string, _prevNotifId: string | null): Promise<string | null> {
  return null;
}
