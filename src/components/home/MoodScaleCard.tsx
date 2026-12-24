// 오늘의 상태 척도 — 기분·불안·예민도·수면 1~10.
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ClipboardList } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import type { SliderKey, SliderValues } from '../../types/app';
import CustomSlider from './CustomSlider';
import { SLIDER_DEFS } from './homeConstants';
import { C, s } from './homeStyles';

interface Props {
  sliders:  SliderValues;
  onChange: (key: SliderKey, value: number) => void;
}

export default function MoodScaleCard({ sliders, onChange }: Props) {
  return (
    <LinearGradient colors={['rgba(255,255,255,0.96)', 'rgba(99,119,70,0.09)']} style={s.card} start={{ x: 0.1, y: 0 }} end={{ x: 1, y: 1 }}>
      <View style={[s.cardHighlightStrip, { pointerEvents: 'none' }]} />
      <View style={s.cardTitleRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.cardTitle}>오늘의 상태 척도</Text>
          <Text style={[s.cardDesc, { marginBottom: 8 }]}>1(낮음) ~ 10(높음)으로 표시해 주세요.</Text>
        </View>
        <TouchableOpacity style={s.assessMiniBtn} onPress={() => router.push('/(surveys)/evaluation-hub' as any)} activeOpacity={0.8}>
          <ClipboardList size={12} color={C.olive} />
          <Text style={s.assessMiniBtnText}>정밀 평가</Text>
        </TouchableOpacity>
      </View>
      {SLIDER_DEFS.map((def, i) => (
        <View key={def.key} style={[s.sliderRow, i < SLIDER_DEFS.length - 1 && s.sliderDivider]}>
          <View style={s.sliderTop}>
            <View style={s.sliderMeta}>
              <Text style={s.emoji}>{def.emoji}</Text>
              <Text style={s.sliderLabel}>{def.label}</Text>
            </View>
            <View style={[s.badge, { backgroundColor: def.color + '1E' }]}>
              <Text style={[s.badgeText, { color: def.color }]}>{sliders[def.key]}점</Text>
            </View>
          </View>
          <CustomSlider value={sliders[def.key]} color={def.color} onCommit={val => onChange(def.key, val)} />
          <View style={s.axisRow}>
            <Text style={s.axisText}>{def.lowText}</Text>
            <Text style={s.axisText}>{def.highText}</Text>
          </View>
        </View>
      ))}
    </LinearGradient>
  );
}
