// 알림창 — 앱(iOS·Android)용.
// 웹은 같은 폴더의 alert.web.ts 가 대신 쓰인다 (Metro 가 플랫폼별로 고름).
// 화면에서는 react-native 의 Alert.alert 대신 언제나 showAlert 를 쓴다:
// react-native-web 의 Alert.alert 는 아무것도 띄우지 않기 때문.
import { Alert, type AlertButton } from 'react-native';

export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  Alert.alert(title, message, buttons);
}
