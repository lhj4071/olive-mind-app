// 홈 화면용 치료 목표 요약 — 주간 체크인 카드와 루틴 옆 🎯 배지.
// 최신 목표 세션(서버 test_results 'treatment_goals')을 화면에 올 때마다 다시 읽는다.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ROUTINES } from '../constants/goalData';
import { supabase } from '../lib/supabase';
import { fetchLatestGoalSession } from '../lib/syncService';
import { getGoalLadder } from '../store/useGoalStore';
import { renderTemplate } from '../utils/templateUtils';

export interface GoalSummary {
  goalCount:    number;
  /** 루틴 문장 → 그 루틴이 돕는 목표 문장 */
  goalLabelMap: Record<string, string>;
}

const EMPTY: GoalSummary = { goalCount: 0, goalLabelMap: {} };

export function useGoalSummary(): GoalSummary {
  const [summary, setSummary] = useState<GoalSummary>(EMPTY);

  const load = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setSummary(EMPTY); return; }
      const gs = await fetchLatestGoalSession(session.user.id);
      if (!gs) { setSummary(EMPTY); return; }

      // 상태(stateId)별 목표 문장
      const goalByState: Record<string, string> = {};
      let goalCount = 0;
      for (const domain of gs.selectedDomains) {
        for (const entry of gs.selectedGoals[domain] ?? []) {
          const level = getGoalLadder(entry.stateId).find(l => l.id === entry.goalId);
          if (!level) continue;
          goalCount++;
          goalByState[entry.stateId] ??= renderTemplate(level.template, level.blanks, entry.filledBlanks).text;
        }
      }

      // 루틴 문장은 기기에 저장된 RoutineItems.label 과 같은 방식(pushGoalSession)으로 만든다
      const goalLabelMap: Record<string, string> = {};
      for (const r of gs.selectedRoutines) {
        const goal = goalByState[r.stateId];
        const item = (ROUTINES[r.stateId] ?? []).find(x => x.id === r.routineId);
        if (!goal || !item) continue;
        goalLabelMap[renderTemplate(item.template, item.blanks, r.filledBlanks).text] = goal;
      }
      setSummary({ goalCount, goalLabelMap });
    } catch { /* 오프라인이면 이전 값 유지 */ }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  return summary;
}
