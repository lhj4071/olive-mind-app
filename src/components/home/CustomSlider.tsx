// 홈 화면 상태 척도 슬라이더 (1~10). 드래그 중엔 UI 스레드에서만 움직이고, 손을 떼면 onCommit 1회.
// (app/(tabs)/index.tsx 에서 옮김)
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { C, THUMB_D, THUMB_R, TRACK_W, USABLE_W } from './homeStyles';
import { shadow } from '../../styles/shadow';

interface SliderProps { value: number; color: string; onCommit: (v: number) => void; }

// TextInput을 Reanimated 애니메이션 컴포넌트로 승격
// (createAnimatedComponent는 모듈 레벨에서 한 번만 호출해야 함)
const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

// 초기 데이터 로드 시 thumb 위치 복원용 스프링 설정
const SPRING_SNAP_CFG = { mass: 0.4, damping: 20, stiffness: 200 } as const;

// ── CustomSlider ──────────────────────────────────────────────────────────────
const CustomSlider = React.memo(({ value, color, onCommit }: SliderProps) => {
  // ── Shared Values (UI 스레드 전용) ──────────────────────────────────────────
  const thumbX     = useSharedValue(((value - 1) / 9) * USABLE_W);
  const startX     = useSharedValue(0);
  const isDragging = useSharedValue(false);

  // 외부 committed value 동기화 (앱 로드 시 저장된 값으로 thumb 이동)
  // diff > 0.5px 일 때만 스프링 실행 → onCommit 직후 재진입(no-op) 방지
  useEffect(() => {
    const target = ((value - 1) / 9) * USABLE_W;
    if (Math.abs(thumbX.value - target) > 0.5) {
      thumbX.value = withSpring(target, SPRING_SNAP_CFG);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // ── Derived snap value (Worklet 전용, JS 브리지 없음) ───────────────────────
  const snapVal = useDerivedValue(() =>
    Math.round((thumbX.value / USABLE_W) * 9 + 1)
  );

  // ── Haptic: 정수 눈금 돌파 시 1회 → runOnJS 최소화 ──────────────────────────
  const triggerHaptic = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
  }, []);

  useAnimatedReaction(
    () => snapVal.value,
    (curr, prev) => {
      if (isDragging.value && prev !== null && curr !== prev) {
        runOnJS(triggerHaptic)();
      }
    },
  );

  // ── Pan 제스처 (드래그 중 runOnJS 0회, onEnd 1회) ──────────────────────────
  const pan = Gesture.Pan()
    .onBegin(() => {
      startX.value     = thumbX.value;
      isDragging.value = true;
    })
    .onUpdate((e) => {
      // 순수 Worklet: SharedValue 변경만, JS 브리지 미사용
      thumbX.value = Math.max(0, Math.min(USABLE_W, startX.value + e.translationX));
    })
    .onEnd(() => {
      isDragging.value = false;
      runOnJS(onCommit)(snapVal.value); // 제스처당 단 1회
    })
    .onFinalize(() => {
      // 취소·인터럽트된 제스처에서도 isDragging 보장 초기화
      isDragging.value = false;
    });

  // ── Animated styles (Worklet) ────────────────────────────────────────────────
  const thumbAnim = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));
  const fillAnim = useAnimatedStyle(() => ({
    width: thumbX.value,
  }));

  // ── Animated text label (Worklet → TextInput value prop 직접 바인딩) ─────────
  // JS re-render 없이 드래그 중 숫자가 실시간 업데이트됨
  const labelProps = useAnimatedProps(() => ({
    value: String(snapVal.value),
  }));

  return (
    <GestureDetector gesture={pan}>
      <View style={sl.wrapper}>
        <View style={sl.trackBg} />
        <Animated.View style={[sl.trackFill, { backgroundColor: color }, fillAnim]} />
        <Animated.View style={[sl.thumb, { borderColor: color }, shadow({ color, y: 4, blur: 10, opacity: 0.36, elevation: 8 }), thumbAnim]}>
          <AnimatedTextInput
            animatedProps={labelProps}
            editable={false}
            caretHidden
            style={[sl.thumbLabel, { color }]}
          />
        </Animated.View>
      </View>
    </GestureDetector>
  );
});

const sl = StyleSheet.create({
  wrapper:   { width: TRACK_W, height: THUMB_D + 4, justifyContent: 'center' },
  trackBg:   { position: 'absolute', left: THUMB_R, right: THUMB_R, height: 6, borderRadius: 3, backgroundColor: C.border },
  trackFill: { position: 'absolute', left: THUMB_R, height: 6, borderRadius: 3 },
  thumb:     { position: 'absolute', width: THUMB_D, height: THUMB_D, borderRadius: THUMB_R, backgroundColor: C.white, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },   // 그림자는 색에 맞춰 렌더에서
  thumbLabel: {
    fontSize:           11,
    fontWeight:         '700',
    textAlign:          'center',
    padding:            0,
    includeFontPadding: false,   // Android 행간 여백 제거
    borderWidth:        0,
    backgroundColor:    'transparent',
  },
});

CustomSlider.displayName = 'CustomSlider';
export default CustomSlider;
