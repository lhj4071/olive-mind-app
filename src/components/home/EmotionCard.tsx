// 지금 감정 — 기본 감정 태그 + 감정 사전에서 고른 단어.
import { Search } from 'lucide-react-native';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import EmotionDictModal from './EmotionDictModal';
import { EMOTION_TAGS } from './homeConstants';
import { C, s } from './homeStyles';

interface Props {
  emotions: Set<string>;
  onToggle: (id: string) => void;
}

export default function EmotionCard({ emotions, onToggle }: Props) {
  const [dictOpen, setDictOpen] = useState(false);
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>지금 감정</Text>
      <Text style={s.cardDesc}>해당하는 감정을 모두 선택해 주세요.</Text>
      <View style={s.chipWrap}>
        {EMOTION_TAGS.map(tag => {
          const on = emotions.has(tag.id);
          return (
            <TouchableOpacity key={tag.id} style={[s.chip, on && s.chipOn]} onPress={() => onToggle(tag.id)} activeOpacity={0.7}>
              <Text style={[s.chipText, on && s.chipTextOn]}>{tag.label}</Text>
            </TouchableOpacity>
          );
        })}
        {/* 감정 사전에서 고른 단어 (기본 태그가 아닌 것) */}
        {Array.from(emotions)
          .filter(id => !EMOTION_TAGS.some(t => t.id === id))
          .map(word => (
            <TouchableOpacity key={word} style={[s.chip, s.chipOn]} onPress={() => onToggle(word)} activeOpacity={0.7}>
              <Text style={[s.chipText, s.chipTextOn]}>#{word} ✕</Text>
            </TouchableOpacity>
          ))}
      </View>

      <TouchableOpacity style={s.emotionDictBtn} onPress={() => setDictOpen(true)} activeOpacity={0.8}>
        <Search size={16} color={C.oliveDark} />
        <Text style={s.emotionDictBtnText}>현재의 감정을 언어화해보세요</Text>
      </TouchableOpacity>

      <EmotionDictModal visible={dictOpen} onClose={() => setDictOpen(false)} emotions={emotions} onToggle={onToggle} />
    </View>
  );
}
