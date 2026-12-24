// 루틴 편집 — 현재 루틴 지우기, 새 루틴 직접 추가, 예시에서 추가.
import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showAlert } from '../../lib/alert';
import type { RoutineItem, RoutinePreset } from '../../types/app';
import AppModal from '../AppModal';
import { ROUTINE_PRESETS } from './homeConstants';
import { C, s } from './homeStyles';

interface Props {
  visible:     boolean;
  onClose:     () => void;
  items:       RoutineItem[];
  onAdd:       (label: string, emoji: string, targetCount: number) => Promise<void>;
  onDelete:    (id: number) => void;
  onAddPreset: (preset: RoutinePreset) => void;
}

export default function RoutineEditModal({ visible, onClose, items, onAdd, onDelete, onAddPreset }: Props) {
  const [emoji,  setEmoji]  = useState('');
  const [label,  setLabel]  = useState('');
  const [target, setTarget] = useState(1);

  const add = async () => {
    const name = label.trim();
    if (!name) { showAlert('입력 오류', '루틴 이름을 입력해 주세요.'); return; }
    await onAdd(name, emoji, target);
    setLabel('');
    setEmoji('');
    setTarget(1);
  };

  const has = (preset: RoutinePreset) => items.some(r => r.label === preset.label);

  return (
    <AppModal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={s.modalSafe}>
        <View style={s.modalHeader}>
          <TouchableOpacity onPress={onClose} style={s.modalCloseBtn}>
            <X size={20} color={C.warmGray} />
          </TouchableOpacity>
          <Text style={s.modalTitle}>루틴 편집</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={s.modalContent} keyboardShouldPersistTaps="handled">
          {/* 현재 루틴 목록 */}
          <Text style={s.routineEditSectionLabel}>현재 루틴</Text>
          {items.length === 0 ? (
            <Text style={s.routineEmptyText}>아직 추가된 루틴이 없어요</Text>
          ) : (
            items.map(item => (
              <View key={item.id} style={s.routineEditItem}>
                <Text style={s.routineEditItemLabel}>
                  {item.emoji ? `${item.emoji} ` : ''}{item.label}
                  {item.targetCount > 1 ? ` (×${item.targetCount})` : ''}
                </Text>
                <TouchableOpacity onPress={() => onDelete(item.id)} style={s.routineDeleteBtn} activeOpacity={0.7}>
                  <X size={16} color={C.textMuted} />
                </TouchableOpacity>
              </View>
            ))
          )}

          {/* 새 루틴 추가 폼 */}
          <Text style={[s.routineEditSectionLabel, s.routineEditSectionMargin]}>새 루틴 추가</Text>
          <View style={s.routineAddForm}>
            <View style={s.routineAddRow}>
              <TextInput
                style={s.routineEmojiInput}
                value={emoji}
                onChangeText={t => setEmoji([...t].slice(0, 2).join(''))}
                placeholder="🌿"
                placeholderTextColor={C.textMuted}
              />
              <TextInput
                style={s.routineLabelInput}
                value={label}
                onChangeText={setLabel}
                placeholder="루틴 이름을 입력하세요"
                placeholderTextColor={C.textMuted}
                maxLength={30}
              />
            </View>
            <View style={s.routineTargetRow}>
              <Text style={s.routineTargetLabel}>목표 횟수</Text>
              <TouchableOpacity onPress={() => setTarget(t => Math.max(1, t - 1))} style={s.routineCounterBtn} activeOpacity={0.7}>
                <Text style={s.routineCounterBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={s.routineTargetCount}>{target}</Text>
              <TouchableOpacity onPress={() => setTarget(t => Math.min(20, t + 1))} style={s.routineCounterBtn} activeOpacity={0.7}>
                <Text style={s.routineCounterBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={add} style={s.routineAddBtn} activeOpacity={0.85}>
              <Text style={s.routineAddBtnText}>추가하기</Text>
            </TouchableOpacity>
          </View>

          {/* 예시 칩 */}
          <Text style={[s.routineEditSectionLabel, s.routineEditSectionMargin]}>예시에서 추가하기</Text>
          <View style={s.chipWrap}>
            {ROUTINE_PRESETS.map(preset => (
              <TouchableOpacity
                key={preset.label}
                style={[s.chip, has(preset) && s.chipOn]}
                onPress={() => onAddPreset(preset)}
                activeOpacity={0.7}
              >
                <Text style={[s.chipText, has(preset) && s.chipTextOn]}>{preset.emoji} {preset.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </AppModal>
  );
}
