// 알림창 — 웹용. 앱용은 alert.ts.
// 브라우저 기본 창(alert / confirm)으로 같은 뜻을 전한다.
//   · 버튼이 없거나 하나 → alert, 닫으면 그 버튼의 onPress
//   · 취소 버튼 + 실행 버튼 → confirm, 확인이면 실행 버튼, 아니면 취소 버튼의 onPress
import type { AlertButton } from 'react-native';

export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  const text    = message ? `${title}\n\n${message}` : title;
  const list    = buttons ?? [];
  const cancel  = list.find(b => b.style === 'cancel');
  const actions = list.filter(b => b.style !== 'cancel');

  if (cancel && actions.length > 0) {
    if (window.confirm(text)) actions[0].onPress?.();
    else cancel.onPress?.();
    return;
  }

  window.alert(text);
  (actions[0] ?? cancel)?.onPress?.();
}
