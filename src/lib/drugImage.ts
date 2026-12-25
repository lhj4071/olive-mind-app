// 약 사진 주소 — 웹에서는 우리 사이트 주소(/drug-img/…)를 거쳐 받는다.
// 웹은 교차 출처 격리 헤더(COEP require-corp)를 쓰는데, 식약처 서버가 CORP 헤더를 보내지 않아
// 사진을 바로 부르면 브라우저가 막는다. 중계 규칙: netlify.toml(배포), metro.config.js·tools/web-test/coi-proxy.js(개발).
// 앱(iOS·Android)은 그런 제한이 없어 원래 주소 그대로.
import { Platform } from 'react-native';

const NEDRUG_IMAGE = 'https://nedrug.mfds.go.kr/pbp/cmn/itemImageDownload/';
export const DRUG_IMG_PATH = '/drug-img/';

export function drugImageUri(url: string): string {
  if (Platform.OS !== 'web' || !url.startsWith(NEDRUG_IMAGE)) return url;
  return DRUG_IMG_PATH + url.slice(NEDRUG_IMAGE.length);
}
