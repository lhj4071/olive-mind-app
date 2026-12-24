// 웹 알림창 대기열 — alert.web.ts 가 넣고, AlertHost(src/components/AlertHost.tsx)가 하나씩 띄운다.
// 앱(iOS·Android)은 기본 Alert 를 쓰므로 여기에 아무것도 들어오지 않는다.
import type { AlertButton } from 'react-native';

export type QueuedAlert = { id: number; title: string; message?: string; buttons: AlertButton[] };

let nextId = 1;
let queue: QueuedAlert[] = [];
const listeners = new Set<() => void>();

function emit() { listeners.forEach(fn => fn()); }

export function enqueueAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  queue = [...queue, { id: nextId++, title, message, buttons: buttons?.length ? buttons : [{ text: '확인' }] }];
  emit();
}

/** 맨 앞 알림창을 닫는다. 눌린 버튼의 onPress 는 닫은 뒤에 부른다(그 안에서 또 showAlert 해도 되도록). */
export function dismissAlert(id: number, button?: AlertButton): void {
  if (queue[0]?.id !== id) return;   // 두 번 눌림 방지
  queue = queue.slice(1);
  emit();
  button?.onPress?.();
}

export function currentAlert(): QueuedAlert | undefined { return queue[0]; }

export function subscribeAlerts(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

// 시험용: 개발 모드 웹에서 브라우저 콘솔·tools/web-test 로 알림창을 바로 띄워 볼 수 있게
if (__DEV__ && typeof window !== 'undefined') {
  (window as unknown as { __showAlert?: typeof enqueueAlert }).__showAlert = enqueueAlert;
}
