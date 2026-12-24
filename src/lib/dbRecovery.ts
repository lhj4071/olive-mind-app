// 기기 저장소(SQLite)를 열지 못했을 때의 복구. (웹은 dbRecovery.web.ts)
// 앱(iOS·Android)에서는 자동 복구 수단이 없으므로 안내 화면만 띄운다.

/** 열기 실패 처리. true 면 복구를 시작했으니(새로고침 등) 기다리고, false 면 안내 화면을 띄운다. */
export function tryRecoverDbOpen(_error: Error): boolean {
  return false;
}

/** 저장소를 정상으로 연 뒤 부른다 — 복구 횟수 초기화 */
export function markDbOpened(): void {}

/** 안내 화면의 "다시 열기" */
export function reopenApp(): void {}
