// ── Olive Mind 레이아웃 기준 ──────────────────────────────────────────────────
// 화면을 "기기 종류"가 아니라 "창 폭"으로 나눈다. 휴대폰 웹 = 앱과 같은 모양,
// PC·태블릿 웹(그리고 iPad 앱) = 넓은 모양. 자세한 원칙은 docs/플랫폼_원칙.md.
//
//   좁음 (< WIDE_MIN)  : 하단 탭 + 화면 전체 폭
//   넓음 (≥ WIDE_MIN)  : 왼쪽 사이드바 + 가운데 본문 열(최대 CONTENT_MAX)
//
// 화면 코드에서 폭이 필요하면 Dimensions.get('window').width 를 직접 쓰지 말고
// contentWidth() / useLayout() 을 쓴다. 넓은 화면에서 창 폭은 본문 폭이 아니다.
import { Dimensions, useWindowDimensions } from 'react-native';

export const LAYOUT = {
  WIDE_MIN:    768,  // 이 폭부터 사이드바 + 가운데 본문 열
  SIDEBAR_W:   220,  // 넓은 화면 왼쪽 사이드바 폭
  CONTENT_MAX: 640,  // 본문 열 최대 폭 (휴대폰 화면 1.5배 정도, 읽기 편한 폭)
} as const;

export function isWideWidth(windowW: number): boolean {
  return windowW >= LAYOUT.WIDE_MIN;
}

/** 창 폭 → 실제 본문 열 폭. 탭 화면 기준(넓으면 사이드바를 뺀다). */
export function contentWidth(windowW: number = Dimensions.get('window').width): number {
  const available = isWideWidth(windowW) ? windowW - LAYOUT.SIDEBAR_W : windowW;
  return Math.min(available, LAYOUT.CONTENT_MAX);
}

/** 컴포넌트 안에서 쓰는 훅. 창 크기가 바뀌면 다시 계산된다. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const isWide = isWideWidth(width);
  return { isWide, windowW: width, windowH: height, contentW: contentWidth(width) };
}

/** 가운데 본문 열 스타일 — 내비게이터의 sceneStyle / contentStyle 에 쓴다. */
export const centeredColumn = {
  width:     '100%',
  maxWidth:  LAYOUT.CONTENT_MAX,
  alignSelf: 'center',
} as const;
