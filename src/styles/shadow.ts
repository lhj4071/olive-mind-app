// 그림자 — 스타일에 shadowColor·shadowOffset… 를 직접 쓰지 말고 이 함수를 쓴다.
//   웹 : boxShadow 한 줄 (react-native-web 은 shadow* 를 쓰면 "deprecated" 경고를 낸다)
//   앱 : 예전과 같은 shadow* + elevation (iOS·Android 모양을 바꾸지 않으려고 그대로 둠)
// 웹 값은 react-native-web 이 shadow* 를 바꾸던 방식과 같다: `x y 반경 색(투명도 곱함)`.
import { Platform } from 'react-native';

type ShadowSpec = {
  color:      string;
  y:          number;
  blur:       number;   // shadowRadius
  opacity:    number;   // shadowOpacity
  x?:         number;
  elevation?: number;   // Android
};

export function shadow({ color, y, blur, opacity, x = 0, elevation }: ShadowSpec) {
  if (Platform.OS === 'web') {
    return { boxShadow: `${x}px ${y}px ${blur}px ${withOpacity(color, opacity)}` };
  }
  return {
    shadowColor:   color,
    shadowOffset:  { width: x, height: y },
    shadowOpacity: opacity,
    shadowRadius:  blur,
    ...(elevation != null ? { elevation } : null),
  };
}

// '#RGB' · '#RRGGBB' · 'rgb(…)' · 'rgba(…)' 에 투명도를 곱한 rgba 문자열
function withOpacity(color: string, opacity: number): string {
  let r: number, g: number, b: number, a = 1;
  const hex = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map(c => c + c).join('') : hex[1];
    r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
  } else {
    const m = color.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
    if (!m) return color;
    r = +m[1]; g = +m[2]; b = +m[3]; if (m[4] != null) a = +m[4];
  }
  return `rgba(${r},${g},${b},${+(a * opacity).toFixed(3)})`;
}
