# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

# 앱·웹 한 코드 원칙

화면을 만들거나 고치기 전에 docs/플랫폼_원칙.md 를 읽는다. 요점:
- 기능(저장·동기화·채점)은 하나, 화면만 창 폭(768px 기준)에 맞게 다르게.
- 창 폭은 `contentWidth()` / `useLayout()` (src/styles/layout.ts), 알림창은 `showAlert`, 팝업은 `AppModal`.
- 기기에 쓴 기록은 서버에도 보낸다. 서버 테이블을 바꾸면 supabase/migrations/ 에 SQL 을 남긴다.
