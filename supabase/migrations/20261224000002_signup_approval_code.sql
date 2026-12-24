-- 2026-12-24  회원가입 승인 코드를 서버에서 검사
-- ─────────────────────────────────────────────────────────────────────────────
-- 배경: 승인 코드('olive2026')를 앱 화면에서만 비교하고 있었음.
--   웹은 코드가 그대로 내려받아지므로 누구나 코드를 보거나, 화면을 거치지 않고
--   Supabase 에 바로 가입할 수 있었음.
-- 바꾼 뒤:
--   · 앱은 가입할 때 signUp(options.data.approval_code) 로 코드를 함께 보냄.
--   · auth.users 에 새 사용자가 들어가기 직전(BEFORE INSERT) 코드를 검사하고,
--     틀리면 가입 자체를 거절함. 검사 뒤 코드는 사용자 정보에서 지움.
--   · 코드는 private.signup_codes 표에 둠 (API 로는 보이지 않는 곳).
--   · 가입 전에 화면에서 "코드가 맞는지"만 물어볼 수 있게 check_signup_code() 를 둠.
-- 이미 있는 계정은 영향 없음.
-- 주의: 이 파일을 실행한 뒤에는 Dashboard 의 "Add user" 로도 계정을 만들 수 없음
--       (코드를 넣을 칸이 없어서). 계정은 앱·웹의 회원가입으로 만든다.
--       옛 HTML 웹(동결)의 회원가입도 코드를 보내지 않으므로 거절됨.
--
-- 코드 바꾸기 (SQL Editor):
--   UPDATE private.signup_codes SET active = false;            -- 옛 코드 끄기
--   INSERT INTO private.signup_codes (code) VALUES ('새코드');  -- 새 코드
-- 이 파일은 여러 번 실행해도 안전함.
-- 실행: Supabase Dashboard > SQL Editor 에 붙여넣고 Run.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.signup_codes (
  code       TEXT PRIMARY KEY,
  active     BOOLEAN     NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
REVOKE ALL ON private.signup_codes FROM PUBLIC, anon, authenticated;

INSERT INTO private.signup_codes (code) VALUES ('olive2026')
ON CONFLICT (code) DO NOTHING;

-- 코드가 맞는지 (공백 무시)
CREATE OR REPLACE FUNCTION private.is_valid_signup_code(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM private.signup_codes
    WHERE active AND code = btrim(coalesce(p_code, ''))
  );
$$;
REVOKE ALL ON FUNCTION private.is_valid_signup_code(TEXT) FROM PUBLIC, anon, authenticated;

-- 가입 화면에서 미리 물어보는 용도 (막는 것은 아래 트리거가 함)
CREATE OR REPLACE FUNCTION public.check_signup_code(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT private.is_valid_signup_code(p_code);
$$;
REVOKE ALL ON FUNCTION public.check_signup_code(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_signup_code(TEXT) TO anon, authenticated;

-- 새 사용자가 만들어지기 직전 검사
CREATE OR REPLACE FUNCTION private.enforce_signup_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_valid_signup_code(NEW.raw_user_meta_data ->> 'approval_code') THEN
    RAISE EXCEPTION 'invalid approval code' USING ERRCODE = 'check_violation';
  END IF;
  -- 코드는 남겨 두지 않음
  NEW.raw_user_meta_data := NEW.raw_user_meta_data - 'approval_code';
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION private.enforce_signup_code() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_signup_code ON auth.users;
CREATE TRIGGER enforce_signup_code
  BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.enforce_signup_code();
