// app/(tabs)/index.tsx — 홈: 오늘 기록(척도·감정·한 줄) + 미니 루틴 + 체크인 + 수면.
// 데이터·저장은 useHomeData(→ useAppStore, 서버 동기화 포함), 화면 조각은 src/components/home/.
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FadeInView } from '../../src/components/DS';
import AnxietyBanner from '../../src/components/home/AnxietyBanner';
import CheckInCard from '../../src/components/home/CheckInCard';
import EmotionCard from '../../src/components/home/EmotionCard';
import HomeHero from '../../src/components/home/HomeHero';
import MoodScaleCard from '../../src/components/home/MoodScaleCard';
import NoteCard from '../../src/components/home/NoteCard';
import RoutineCard from '../../src/components/home/RoutineCard';
import RoutineEditModal from '../../src/components/home/RoutineEditModal';
import SleepCard from '../../src/components/home/SleepCard';
import { s } from '../../src/components/home/homeStyles';
import { useGoalSummary } from '../../src/hooks/useGoalSummary';
import { useHomeData } from '../../src/hooks/useHomeData';
import { showAlert } from '../../src/lib/alert';
import { DEFAULT_SLIDERS, parseScoreJson, type SliderKey, type SliderValues } from '../../src/types/app';

export default function HomeScreen() {
  const home  = useHomeData();
  const goals = useGoalSummary();

  // ── 오늘 기록 입력값 (저장 전까지는 이 화면만 가진다) ─────────────────────
  const [sliders,  setSliders]  = useState<SliderValues>(DEFAULT_SLIDERS);
  const [emotions, setEmotions] = useState<Set<string>>(new Set());
  const [note,     setNote]     = useState('');
  const [routineEditOpen, setRoutineEditOpen] = useState(false);

  // 저장된 오늘 기록을 입력란에 채운다 — 날짜가 바뀌었거나 처음 읽혔을 때만
  // (다른 탭에 다녀와 다시 읽어도 쓰던 내용을 덮지 않도록)
  const hydratedDate = useRef<string | null>(null);
  useEffect(() => {
    const log = home.todayMoodLog;
    if (!log || hydratedDate.current === log.date) return;
    hydratedDate.current = log.date;
    setSliders({ ...DEFAULT_SLIDERS, ...parseScoreJson(log.score) });
    try { setEmotions(new Set(JSON.parse(log.tags ?? '[]') as string[])); } catch { /* ignore */ }
    setNote(log.memo ?? '');
  }, [home.todayMoodLog]);

  const onSliderChange = useCallback((key: SliderKey, val: number) => {
    setSliders(prev => ({ ...prev, [key]: val }));
  }, []);

  const toggleEmotion = useCallback((id: string) => {
    setEmotions(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }, []);

  const handleSave = async () => {
    if (emotions.size === 0) { showAlert('감정 선택 필요', '감정 태그를 하나 이상 선택해 주세요.'); return; }
    try {
      await home.saveMoodLog(sliders, emotions, note);
      showAlert('저장 완료', '오늘의 기록이 안전하게 저장되었습니다.');
    } catch {
      showAlert('오류', '기록을 저장하지 못했어요. 다시 시도해 주세요.');
    }
  };

  const handleHarvest = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    try {
      await home.harvestOlive();
      showAlert('수확 완료! 🫒', '올리브를 수확했습니다!\n오늘도 자신을 잘 돌봐주었어요.');
    } catch {
      showAlert('오류', '수확 중 문제가 발생했습니다.');
    }
  };

  const hasTodayLog = home.todayMoodLog !== null;

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={80}>
        <FadeInView style={s.flex}>
          <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <HomeHero
              hasTodayLog={hasTodayLog}
              carePoints={home.carePoints}
              harvestedCount={home.harvestedCount}
              daysSinceLastLog={home.daysSinceLastLog}
              onHarvest={handleHarvest}
            />

            <MoodScaleCard sliders={sliders} onChange={onSliderChange} />
            <AnxietyBanner anxiety={sliders.anxiety} />
            <EmotionCard emotions={emotions} onToggle={toggleEmotion} />
            <NoteCard note={note} onChange={setNote} />

            <TouchableOpacity onPress={handleSave} activeOpacity={0.85} style={{ borderRadius: 100, overflow: 'hidden', marginTop: 4 }}>
              <LinearGradient colors={['#637746', '#45582F']} style={s.saveBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={s.saveBtnText}>{hasTodayLog ? '기록 업데이트하기' : '기록 저장하기'}</Text>
              </LinearGradient>
            </TouchableOpacity>

            <RoutineCard
              items={home.routineItems}
              counts={home.routineCounts}
              goalLabelMap={goals.goalLabelMap}
              onAdjust={(id, delta) => { home.adjustRoutineCount(id, delta).catch(() => {}); }}
              onOpenEdit={() => setRoutineEditOpen(true)}
            />
            <CheckInCard goalCount={goals.goalCount} />
            <SleepCard bed={home.sleepBed} wake={home.sleepWake} active={home.sleepActive} onSave={home.saveSleepSettings} />

            <View style={{ height: 24 }} />
          </ScrollView>
        </FadeInView>
      </KeyboardAvoidingView>

      <RoutineEditModal
        visible={routineEditOpen}
        onClose={() => setRoutineEditOpen(false)}
        items={home.routineItems}
        onAdd={home.addRoutineItem}
        onDelete={id => { home.deleteRoutineItem(id).catch(() => {}); }}
        onAddPreset={preset => { home.addPresetRoutine(preset).catch(() => {}); }}
      />
    </SafeAreaView>
  );
}
