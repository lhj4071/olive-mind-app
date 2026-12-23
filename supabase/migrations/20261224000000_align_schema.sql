-- 2026-12-24  서버 테이블을 앱·웹 코드가 기대하는 모양으로 맞춤
-- ─────────────────────────────────────────────────────────────────────────────
-- 배경: 서버 테이블이 코드보다 옛 모양이라 저장이 조용히 실패하고 있었음.
--   · mood_logs / routine_items / routine_logs / breathing_logs : updated_at 없음
--   · medications      : item_seq, item_name, entp_name, dosage, memo, added_at 없음 (옛 drug_id 만 있음)
--   · side_effect_logs : item_seq, item_name, effects, logged_at 없음
-- 이 파일은 여러 번 실행해도 안전함(있으면 건너뜀). 기존 행은 지우지 않음.
-- 실행: Supabase Dashboard > SQL Editor 에 붙여넣고 Run.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. updated_at (upsert 할 때 코드가 보냄)
ALTER TABLE public.mood_logs      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.routine_items  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.routine_logs   ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.breathing_logs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- 2. medications — 새 칸 추가. 기존 행이 있을 수 있으니 NOT NULL 은 걸지 않음.
ALTER TABLE public.medications ADD COLUMN IF NOT EXISTS item_seq   TEXT;
ALTER TABLE public.medications ADD COLUMN IF NOT EXISTS item_name  TEXT;
ALTER TABLE public.medications ADD COLUMN IF NOT EXISTS entp_name  TEXT;
ALTER TABLE public.medications ADD COLUMN IF NOT EXISTS dosage     TEXT;
ALTER TABLE public.medications ADD COLUMN IF NOT EXISTS memo       TEXT;
ALTER TABLE public.medications ADD COLUMN IF NOT EXISTS added_at   TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.medications ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
-- 옛 drug_id 값이 있으면 item_seq 로 옮겨둠 (drug_id 칸은 그대로 둠)
UPDATE public.medications SET item_seq = drug_id::text WHERE item_seq IS NULL AND drug_id IS NOT NULL;

-- 3. side_effect_logs
ALTER TABLE public.side_effect_logs ADD COLUMN IF NOT EXISTS item_seq   TEXT;
ALTER TABLE public.side_effect_logs ADD COLUMN IF NOT EXISTS item_name  TEXT;
ALTER TABLE public.side_effect_logs ADD COLUMN IF NOT EXISTS effects    TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE public.side_effect_logs ADD COLUMN IF NOT EXISTS logged_at  TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.side_effect_logs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
UPDATE public.side_effect_logs SET logged_at = created_at WHERE created_at IS NOT NULL AND logged_at > created_at;

-- 4. upsert 충돌 기준(UNIQUE). 같은 칸 묶음의 UNIQUE 가 이미 있으면 건너뜀.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('mood_logs',      'user_id,date'),
    ('routine_logs',   'user_id,date'),
    ('breathing_logs', 'user_id,date'),
    ('user_stats',     'user_id,key'),
    ('sleep_settings', 'user_id'),
    ('medications',    'user_id,item_seq')
  ) AS t(tbl, cols)
  LOOP
    IF NOT EXISTS (
      SELECT 1
      FROM pg_index i
      JOIN pg_class c ON c.oid = i.indrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relname = r.tbl AND i.indisunique
        AND (SELECT string_agg(a.attname, ',' ORDER BY a.attname)
             FROM unnest(i.indkey) k JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum = k)
          = (SELECT string_agg(x, ',' ORDER BY x) FROM unnest(string_to_array(r.cols, ',')) x)
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I UNIQUE (%s)',
                     r.tbl, r.tbl || '_' || replace(r.cols, ',', '_') || '_key', r.cols);
      RAISE NOTICE 'added UNIQUE (%) on %', r.cols, r.tbl;
    END IF;
  END LOOP;
END $$;

-- 5. PostgREST 가 새 칸을 바로 알도록
NOTIFY pgrst, 'reload schema';
