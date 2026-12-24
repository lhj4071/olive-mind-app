// 감정 언어화하기 — 에너지·쾌/불쾌 4사분면 → 세부 묶음 → 감정 단어 고르기 (3단계).
import { ChevronLeft, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppModal from '../AppModal';
import { EMOTION_QUADRANTS, type EmotionCategory, type Quadrant } from './homeConstants';
import { C, s } from './homeStyles';

interface Props {
  visible:  boolean;
  onClose:  () => void;
  emotions: Set<string>;
  onToggle: (word: string) => void;
}

export default function EmotionDictModal({ visible, onClose, emotions, onToggle }: Props) {
  const [step,     setStep]     = useState<1 | 2 | 3>(1);
  const [quadrant, setQuadrant] = useState<Quadrant | null>(null);
  const [category, setCategory] = useState<EmotionCategory | null>(null);

  const close = () => {
    onClose();
    setStep(1);
    setQuadrant(null);
    setCategory(null);
  };

  return (
    <AppModal visible={visible} animationType="slide" transparent={false} onRequestClose={close}>
      <SafeAreaView style={s.modalSafe}>
        <View style={s.modalHeader}>
          <TouchableOpacity onPress={close} style={s.modalCloseBtn}>
            <X size={20} color={C.warmGray} />
          </TouchableOpacity>
          <Text style={s.modalTitle}>감정 언어화하기</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* Step 1: 4사분면 에너지 선택 */}
        {step === 1 && (
          <ScrollView contentContainerStyle={s.modalContent}>
            <Text style={s.dictStepGuide}>
              {'지금 나의 에너지는 어떤가요?\n가장 가까운 영역을 선택해 보세요.'}
            </Text>
            <View style={s.circumplexWrapper}>
              <View style={s.axisX} />
              <View style={s.axisY} />
              <Text style={[s.axisLabel, s.axisLabelTop]}>에너지 높음</Text>
              <Text style={[s.axisLabel, s.axisLabelBottom]}>에너지 낮음</Text>
              <Text style={[s.axisLabel, s.axisLabelLeft]}>부정적</Text>
              <Text style={[s.axisLabel, s.axisLabelRight]}>긍정적</Text>
              {/* 왼위 Q3, 오른위 Q1, 왼아래 Q4, 오른아래 Q2 */}
              <View style={s.quadrantContainer}>
                {(['Q3', 'Q1', 'Q4', 'Q2'] as const).map((qId) => {
                  const q = EMOTION_QUADRANTS.find(x => x.id === qId)!;
                  return (
                    <TouchableOpacity
                      key={q.id}
                      style={[s.quadrantBox, { backgroundColor: q.color + '15', borderColor: q.color }]}
                      onPress={() => { setQuadrant(q); setStep(2); }}
                      activeOpacity={0.7}
                    >
                      <Text style={[s.quadrantBoxTitle, { color: q.color }]}>{q.title.split(' · ')[0]}</Text>
                      <Text style={s.quadrantBoxDesc} numberOfLines={2}>{q.desc}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        )}

        {/* Step 2: 세부 카테고리 선택 */}
        {step === 2 && quadrant && (
          <ScrollView contentContainerStyle={s.modalContent}>
            <TouchableOpacity style={s.dictBackBtn} onPress={() => setStep(1)}>
              <ChevronLeft size={16} color={C.warmGray} />
              <Text style={s.dictBackTxt}>이전 단계로</Text>
            </TouchableOpacity>
            <View style={[s.dictStepBadge, { backgroundColor: quadrant.color + '22' }]}>
              <Text style={[s.dictStepBadgeTxt, { color: quadrant.color }]}>{quadrant.title}</Text>
            </View>
            <Text style={s.dictStepGuide}>어떤 느낌에 가장 가까운가요?</Text>
            <View style={s.categoryList}>
              {quadrant.categories.map(cat => (
                <TouchableOpacity
                  key={cat.subTitle}
                  style={[s.categoryCard, { borderLeftColor: quadrant.color }]}
                  onPress={() => { setCategory(cat); setStep(3); }}
                  activeOpacity={0.8}
                >
                  <Text style={s.categoryTitle}>{cat.subTitle}</Text>
                  <Text style={s.categoryWords} numberOfLines={1}>
                    {cat.words.slice(0, 4).join(' · ')} …
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}

        {/* Step 3: 감정 단어 다중 선택 */}
        {step === 3 && category && quadrant && (
          <ScrollView contentContainerStyle={s.modalContent}>
            <TouchableOpacity style={s.dictBackBtn} onPress={() => setStep(2)}>
              <ChevronLeft size={16} color={C.warmGray} />
              <Text style={s.dictBackTxt}>이전 단계로</Text>
            </TouchableOpacity>
            <View style={[s.dictStepBadge, { backgroundColor: quadrant.color + '22' }]}>
              <Text style={[s.dictStepBadgeTxt, { color: quadrant.color }]}>{category.subTitle}</Text>
            </View>
            <Text style={s.dictStepGuide}>지금 마음을 가장 잘 표현하는 단어들을 모두 선택해 보세요.</Text>
            <View style={s.chipWrap}>
              {category.words.map(word => {
                const on = emotions.has(word);
                return (
                  <TouchableOpacity
                    key={word}
                    style={[s.chip, on && { backgroundColor: quadrant.color + '33', borderColor: quadrant.color }]}
                    onPress={() => onToggle(word)}
                    activeOpacity={0.7}
                  >
                    <Text style={[s.chipText, on && { color: quadrant.color, fontWeight: '700' }]}>{word}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              style={[s.saveBtn, { marginTop: 32, backgroundColor: quadrant.color }]}
              onPress={close}
              activeOpacity={0.85}
            >
              <Text style={s.saveBtnText}>선택 완료</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </SafeAreaView>
    </AppModal>
  );
}
