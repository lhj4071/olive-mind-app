// 알림창 — 웹용. 앱용은 alert.ts.
// 브라우저 기본 창(alert / confirm) 대신 앱 디자인에 맞춘 창을 띄운다.
// 실제 창은 app/_layout.tsx 에 놓인 AlertHost 가 그린다 (src/components/AlertHost.tsx).
// 버튼 규칙은 앱의 Alert 와 같다: 없으면 '확인' 하나, style 'cancel' 은 취소, 'destructive' 는 빨간 글자.
import type { AlertButton } from 'react-native';
import { enqueueAlert } from './alertQueue';

export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  enqueueAlert(title, message, buttons);
}
