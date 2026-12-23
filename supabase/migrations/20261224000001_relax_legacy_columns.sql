-- 2026-12-24 (2)  옛 칸의 NOT NULL 풀기
-- ─────────────────────────────────────────────────────────────────────────────
-- 20261224000000_align_schema.sql 실행 뒤에도 약물·부작용 저장이 막혔음.
-- 옛 모양의 칸이 NOT NULL 로 남아 있어서, 새 코드가 그 칸을 비워 보내면 거절됨.
--   · medications      : drug_id, dose, start_date   (새 코드는 item_seq, dosage, added_at 사용)
--   · side_effect_logs : date, med_id, se            (새 코드는 logged_at, item_seq, effects 사용)
-- 옛 칸과 그 안의 값은 지우지 않음. 여러 번 실행해도 안전함.
-- 실행: Supabase Dashboard > SQL Editor 에 붙여넣고 Run.
-- ─────────────────────────────────────────────────────────────────────────────

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('medications',      'drug_id'),
    ('medications',      'dose'),
    ('medications',      'start_date'),
    ('side_effect_logs', 'date'),
    ('side_effect_logs', 'med_id'),
    ('side_effect_logs', 'se')
  ) AS t(tbl, col)
  LOOP
    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = 'public' AND table_name = r.tbl
                 AND column_name = r.col AND is_nullable = 'NO') THEN
      EXECUTE format('ALTER TABLE public.%I ALTER COLUMN %I DROP NOT NULL', r.tbl, r.col);
      RAISE NOTICE 'dropped NOT NULL on %.%', r.tbl, r.col;
    END IF;
  END LOOP;
END $$;

-- 옛 dose 값이 있으면 새 dosage 칸으로 옮겨둠
UPDATE public.medications SET dosage = dose::text WHERE dosage IS NULL AND dose IS NOT NULL;

NOTIFY pgrst, 'reload schema';
