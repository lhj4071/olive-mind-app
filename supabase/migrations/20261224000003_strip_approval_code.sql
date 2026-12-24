-- 2026-12-24  승인 코드가 사용자 정보에 남는 것 막기 (20261224000002 보충)
-- ─────────────────────────────────────────────────────────────────────────────
-- 배경: 가입 직전(INSERT) 트리거에서 approval_code 를 지워도, Supabase 가입 처리가
--   곧이어 사용자 정보(raw_user_meta_data)를 한 번 더 써서(UPDATE) 코드가 되살아났음.
--   가입을 막는 검사 자체는 정상 동작함 — 이 파일은 코드를 남기지 않는 것만 보충.
-- 바꾼 뒤: 사용자 정보가 바뀔 때마다 approval_code 를 지우고, 이미 남은 것도 지움.
-- 이 파일은 여러 번 실행해도 안전함.
-- 실행: Supabase Dashboard > SQL Editor 에 붙여넣고 Run.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION private.strip_approval_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.raw_user_meta_data ? 'approval_code' THEN
    NEW.raw_user_meta_data := NEW.raw_user_meta_data - 'approval_code';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION private.strip_approval_code() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS strip_approval_code ON auth.users;
CREATE TRIGGER strip_approval_code
  BEFORE UPDATE OF raw_user_meta_data ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.strip_approval_code();

-- 이미 남아 있는 코드 지우기
UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data - 'approval_code'
WHERE raw_user_meta_data ? 'approval_code';
