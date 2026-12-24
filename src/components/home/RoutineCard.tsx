// 오늘의 미니 루틴 — 체크(목표 1회) 또는 −/+ 횟수, 진행 막대, 목표 연결 배지.
import { router } from 'expo-router';
import { CheckCircle, Circle, Settings } from 'lucide-react-native';
import React, { useRef } from 'react';
import { Animated as RNAnimated, Text, TouchableOpacity, View } from 'react-native';
import type { RoutineItem } from '../../types/app';
import { C, s } from './homeStyles';

interface Props {
  items:        RoutineItem[];
  counts:       Record<number, number>;
  goalLabelMap: Record<string, string>;
  onAdjust:     (id: number, delta: number) => void;
  onOpenEdit:   () => void;
}

export default function RoutineCard({ items, counts, goalLabelMap, onAdjust, onOpenEdit }: Props) {
  // 누를 때 살짝 커졌다 돌아오는 효과 (루틴 id 별)
  const scaleAnims = useRef(new Map<number, RNAnimated.Value>()).current;
  const animFor = (id: number) => {
    let v = scaleAnims.get(id);
    if (!v) { v = new RNAnimated.Value(1); scaleAnims.set(id, v); }
    return v;
  };

  const adjust = (item: RoutineItem, delta: number) => {
    const current = counts[item.id] ?? 0;
    const next    = Math.max(0, Math.min(item.targetCount, current + delta));
    if (next === current) return;
    const anim = animFor(item.id);
    RNAnimated.sequence([
      RNAnimated.spring(anim, { toValue: 1.12, useNativeDriver: true, speed: 50, bounciness: 8 }),
      RNAnimated.spring(anim, { toValue: 1.0,  useNativeDriver: true, speed: 50, bounciness: 4 }),
    ]).start();
    onAdjust(item.id, delta);
  };

  const total     = items.length;
  const doneCount = items.filter(item => (counts[item.id] ?? 0) >= item.targetCount).length;
  const allDone   = total > 0 && doneCount === total;
  const fillPct   = total > 0 ? doneCount / total : 0;

  return (
    <View style={s.routineCard}>
      <View style={s.sectionHeadingRow}>
        <Text style={s.sectionHeading}>오늘의 미니 루틴</Text>
        <View style={s.routineHeaderBtns}>
          <TouchableOpacity onPress={() => router.push('/goal-setting' as any)} style={s.routineGoalBtn} activeOpacity={0.7}>
            <Text style={s.routineGoalBtnText}>🎯 목표 설정</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onOpenEdit} style={s.routineSettingsBtn} activeOpacity={0.7}>
            <Settings size={18} color={C.textMuted} />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={s.sectionSub}>작은 행동 하나가 회복의 시작입니다.</Text>

      {total === 0 ? (
        <View style={s.routineEmptyWrap}>
          <Text style={s.routineEmptyText}>아직 설정된 루틴이 없어요</Text>
          <Text style={s.routineEmptyDesc}>오늘 하루, 잠시 쉬어가는 건 어떨까요?</Text>
          <TouchableOpacity style={s.routineGoalCta} onPress={() => router.push('/goal-setting' as any)} activeOpacity={0.85}>
            <Text style={s.routineGoalCtaText}>🎯 나의 치료 목표와 루틴 설정하기</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.routineEmptyBtn} onPress={onOpenEdit} activeOpacity={0.8}>
            <Text style={s.routineEmptyBtnText}>직접 루틴 추가하기</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={s.routineProgressTrack}>
            <View style={[s.routineProgressFill, { width: `${fillPct * 100}%` as any }]} />
          </View>
          <Text style={s.routineProgressLabel}>{doneCount} / {total} 완료</Text>

          {items.map((item, idx) => {
            const current    = counts[item.id] ?? 0;
            const done       = current >= item.targetCount;
            const linkedGoal = goalLabelMap[item.label];
            return (
              <RNAnimated.View
                key={item.id}
                style={[s.routineItem, idx > 0 && s.routineItemBorder, { transform: [{ scale: animFor(item.id) }] }]}
              >
                <View style={s.routineItemInner}>
                  {item.targetCount === 1 ? (
                    <TouchableOpacity onPress={() => adjust(item, done ? -1 : 1)} activeOpacity={0.7}>
                      {done ? <CheckCircle size={22} color={C.olive} /> : <Circle size={22} color={C.dim} />}
                    </TouchableOpacity>
                  ) : (
                    <View style={s.routineCounter}>
                      <TouchableOpacity onPress={() => adjust(item, -1)} style={s.routineCounterBtn} activeOpacity={0.7}>
                        <Text style={s.routineCounterBtnText}>−</Text>
                      </TouchableOpacity>
                      <Text style={s.routineCounterText}>{current}/{item.targetCount}</Text>
                      <TouchableOpacity onPress={() => adjust(item, 1)} style={s.routineCounterBtn} activeOpacity={0.7}>
                        <Text style={s.routineCounterBtnText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  <View style={s.routineLabelWrap}>
                    {item.emoji ? <Text style={s.routineItemEmoji}>{item.emoji}</Text> : null}
                    <View style={s.routineLabelCol}>
                      <Text style={[s.routineLabel, done && s.routineLabelDone]} numberOfLines={2}>{item.label}</Text>
                      {linkedGoal ? (
                        <View style={s.routineGoalBadge}>
                          <Text style={s.routineGoalBadgeText} numberOfLines={1}>🎯 {linkedGoal}</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </View>
              </RNAnimated.View>
            );
          })}

          {allDone && (
            <View style={s.routineAllDone}>
              <Text style={s.routineAllDoneText}>오늘 루틴을 모두 완료했어요 🌿</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}
