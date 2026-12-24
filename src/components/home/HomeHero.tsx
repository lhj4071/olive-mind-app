// 홈 맨 위 인사 영역 — 시간대 인사말 + 올리브 나무(돌봄 점수로 자람, 6단계에서 눌러 수확).
import React, { useEffect } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { computeTreeLevel } from '../../types/app';
import { getGreeting, TREE_IMAGES, TREE_MESSAGES } from './homeConstants';
import { s } from './homeStyles';
import { shadow } from '../../styles/shadow';

interface Props {
  hasTodayLog:      boolean;
  carePoints:       number;
  harvestedCount:   number;
  daysSinceLastLog: number;
  onHarvest:        () => void;
}

export default function HomeHero({ hasTodayLog, carePoints, harvestedCount, daysSinceLastLog, onHarvest }: Props) {
  const greeting  = getGreeting();
  const todayFull = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });

  const treeLevel     = computeTreeLevel(carePoints, harvestedCount, daysSinceLastLog);
  const isHarvestable = treeLevel === 6;
  const isWithered    = treeLevel === 7;
  const message       = TREE_MESSAGES[treeLevel] ?? '';

  // 처음 나타날 때 나무가 튀어나오는 효과
  const treeEntryScale = useSharedValue(0);
  const treeEntryStyle = useAnimatedStyle(() => ({
    transform:       [{ scale: treeEntryScale.value }],
    backgroundColor: 'transparent',
  }));
  useEffect(() => {
    treeEntryScale.value = withSpring(1, { mass: 0.7, damping: 12, stiffness: 150 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 수확할 수 있을 때 깜빡임
  const harvestBlink = useSharedValue(0);
  const harvestBlinkStyle = useAnimatedStyle(() => ({
    opacity:         harvestBlink.value,
    backgroundColor: 'rgba(214,140,69,0.25)',
    borderRadius:    50,
    position:        'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  }));
  useEffect(() => {
    harvestBlink.value = isHarvestable
      ? withRepeat(withTiming(1, { duration: 700 }), -1, true)
      : withTiming(0, { duration: 300 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHarvestable]);

  return (
    <View style={[s.calmZoneShadow, shadow({ color: greeting.calmBg, y: 7, blur: 18, opacity: 0.32, elevation: 7 })]}>
      <View style={[s.calmZone, { backgroundColor: greeting.calmBg }]}>
        <View style={[s.calmHighlight, { pointerEvents: 'none' }]} />
        <View style={s.calmRow}>
          {/* ── 좌측: 인사말 ── */}
          <View style={s.calmLeft}>
            <Text style={s.calmEmoji}>{greeting.emoji}</Text>
            <Text style={s.calmGreeting}>{greeting.text}</Text>
            <Text style={s.calmDate}>{todayFull}</Text>
            <Text style={s.calmQuestion}>
              {hasTodayLog ? '오늘 기록이 저장되어 있어요 🌿' : '오늘 하루 어떠셨나요?'}
            </Text>
          </View>

          {/* ── 우측: 올리브 나무 ── */}
          <View style={s.calmRight}>
            <TouchableOpacity
              onPress={isHarvestable ? onHarvest : undefined}
              activeOpacity={isHarvestable ? 0.75 : 1}
              style={{ backgroundColor: 'transparent' }}
            >
              <Animated.View style={[s.treeContainer, treeEntryStyle, { backgroundColor: 'transparent' }]}>
                {isHarvestable && <Animated.View style={harvestBlinkStyle} />}
                <Image source={TREE_IMAGES[treeLevel]} style={s.treeImage} resizeMode="contain" fadeDuration={0} />
              </Animated.View>
            </TouchableOpacity>

            <View style={s.calmTreeInfo}>
              <View style={s.careBadge}>
                <Text style={s.careBadgeText}>🫒 {harvestedCount}개</Text>
              </View>
              <Text style={[s.treeMessage, isHarvestable && s.treeMessageHarvest, isWithered && s.treeMessageWithered]}>
                {message}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
