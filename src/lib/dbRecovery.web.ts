// 웹 기기 저장소(wa-sqlite, OPFS) 열기 실패 복구.
//
// 브라우저가 기록 중에 강제 종료되면, 다음에 브라우저를 처음 켰을 때 저장소 열기가
// InvalidStateError 로 실패할 수 있다(2026-12 확인: 강제 종료 시험에서 대략 6~10번에 1번).
// 이때는 같은 브라우저 안에서 새로고침을 몇 번 해도 계속 실패하고, 브라우저를 완전히 껐다 켜면 풀린다.
// → 한 번만 자동 새로고침해 보고(일시적인 경우 대비), 안 되면 안내 화면(app/_layout.tsx DbErrorScreen).
// 기록은 서버에도 있으므로 저장소 파일을 지우는 식의 복구는 하지 않는다.
const KEY = 'olive-mind:db-open-retries';
const RETRY_DELAYS_MS = [1500];
const MAX_RETRIES = RETRY_DELAYS_MS.length;

function retries(): number {
  try { return Number(sessionStorage.getItem(KEY) ?? '0') || 0; } catch { return MAX_RETRIES; }
}

export function tryRecoverDbOpen(error: Error): boolean {
  const n = retries();
  if (n >= MAX_RETRIES) return false;
  try { sessionStorage.setItem(KEY, String(n + 1)); } catch { return false; }
  console.warn(`[db] 저장소 열기 실패 — 새로고침으로 다시 시도 (${n + 1}/${MAX_RETRIES}):`, error.message);
  setTimeout(() => window.location.reload(), RETRY_DELAYS_MS[n]);
  return true;
}

export function markDbOpened(): void {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
}

export function reopenApp(): void {
  markDbOpened();
  window.location.reload();
}
