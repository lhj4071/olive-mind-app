// src/hooks/useHomeData.ts
//
// 홈 화면이 쓰는 데이터·동작을 한곳에 모은 훅.
//   - 기기 DB(useSQLiteContext)를 useAppStore 동작에 묶어 준다 → 화면은 db 를 모른다.
//   - 처음 열 때 store.initialize, 다시 화면에 올 때마다 store.refresh
//     (도구함에서 호흡을 하거나 서버에서 내려받은 기록이 바로 보이도록).
//   - 서버 저장은 store 안에서 한다(기기에 쓴 것은 서버에도 — docs/플랫폼_원칙.md).

import { useCallback, useEffect } from 'react';
import { useFocusEffect }          from 'expo-router';
import { useSQLiteContext }        from 'expo-sqlite';
import { useAppStore }             from '../store/useAppStore';
import { scheduleBedtimeReminder } from '../lib/sleepNotification';
import type { SliderValues, RoutinePreset } from '../types/app';

export function useHomeData() {
  const db = useSQLiteContext();

  // ── 스토어에서 상태 slice 구독 ─────────────────────────────────────────────
  const isInitialized    = useAppStore(s => s.isInitialized);
  const todayMoodLog     = useAppStore(s => s.todayMoodLog);
  const routineItems     = useAppStore(s => s.routineItems);
  const routineCounts    = useAppStore(s => s.routineCounts);
  const carePoints       = useAppStore(s => s.carePoints);
  const harvestedCount   = useAppStore(s => s.harvestedCount);
  const daysSinceLastLog = useAppStore(s => s.daysSinceLastLog);
  const sleepBed         = useAppStore(s => s.sleepBed);
  const sleepWake        = useAppStore(s => s.sleepWake);
  const sleepActive      = useAppStore(s => s.sleepActive);

  // ── 스토어 액션 참조 ──────────────────────────────────────────────────────
  const storeInitialize        = useAppStore(s => s.initialize);
  const storeRefresh           = useAppStore(s => s.refresh);
  const storeSaveMoodLog       = useAppStore(s => s.saveMoodLog);
  const storeAdjustRoutine     = useAppStore(s => s.adjustRoutineCount);
  const storeAddRoutineItem    = useAppStore(s => s.addRoutineItem);
  const storeDeleteRoutineItem = useAppStore(s => s.deleteRoutineItem);
  const storeAddPreset         = useAppStore(s => s.addPresetRoutine);
  const storeHarvest           = useAppStore(s => s.harvestOlive);
  const storeSaveSleep         = useAppStore(s => s.saveSleepSettings);

  useEffect(() => { void storeInitialize(db); }, [db, storeInitialize]);

  // 다른 탭·목표 설정 화면에서 돌아오면 다시 읽기 (첫 진입은 initialize 가 맡음)
  useFocusEffect(useCallback(() => {
    if (useAppStore.getState().isInitialized) void storeRefresh(db);
  }, [db, storeRefresh]));

  // ── db 바인딩 액션 ────────────────────────────────────────────────────────
  const saveMoodLog = useCallback(
    (sliders: SliderValues, emotions: Set<string>, note: string) =>
      storeSaveMoodLog(db, sliders, emotions, note),
    [db, storeSaveMoodLog],
  );

  const adjustRoutineCount = useCallback(
    (id: number, delta: number) => storeAdjustRoutine(db, id, delta),
    [db, storeAdjustRoutine],
  );

  const addRoutineItem = useCallback(
    (label: string, emoji: string, targetCount: number) =>
      storeAddRoutineItem(db, label, emoji, targetCount),
    [db, storeAddRoutineItem],
  );

  const deleteRoutineItem = useCallback(
    (id: number) => storeDeleteRoutineItem(db, id),
    [db, storeDeleteRoutineItem],
  );

  const addPresetRoutine = useCallback(
    (preset: RoutinePreset) => storeAddPreset(db, preset),
    [db, storeAddPreset],
  );

  const harvestOlive = useCallback(() => storeHarvest(db), [db, storeHarvest]);

  /** 수면 시간 저장 + 취침 준비 알림 다시 예약 (웹은 예약하지 않음) */
  const saveSleepSettings = useCallback(async (bedTime: string, wakeTime: string) => {
    const row = await db.getFirstAsync<{ notifId: string | null }>('SELECT notifId FROM SleepSettings LIMIT 1');
    const notifId = await scheduleBedtimeReminder(bedTime, row?.notifId ?? null);
    await storeSaveSleep(db, bedTime, wakeTime, notifId);
  }, [db, storeSaveSleep]);

  return {
    isInitialized,
    todayMoodLog,
    routineItems,
    routineCounts,
    carePoints,
    harvestedCount,
    daysSinceLastLog,
    sleepBed,
    sleepWake,
    sleepActive,

    saveMoodLog,
    adjustRoutineCount,
    addRoutineItem,
    deleteRoutineItem,
    addPresetRoutine,
    harvestOlive,
    saveSleepSettings,
  } as const;
}

export type HomeData = ReturnType<typeof useHomeData>;
