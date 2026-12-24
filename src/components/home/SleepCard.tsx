// 수면 루틴 한 줄 + 설정 팝업. 앱에서는 취침 30분 전 알림을 예약한다(웹은 시간만 저장).
import { LinearGradient } from 'expo-linear-gradient';
import { Moon, Settings } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showAlert } from '../../lib/alert';
import { BEDTIME_REMINDER_SUPPORTED } from '../../lib/sleepNotification';
import AppModal from '../AppModal';
import { computeNotifTime } from './homeConstants';
import { C, s } from './homeStyles';

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

interface Props {
  bed:    string;
  wake:   string;
  active: boolean;
  onSave: (bed: string, wake: string) => Promise<void>;
}

export default function SleepCard({ bed, wake, active, onSave }: Props) {
  const [open,      setOpen]      = useState(false);
  const [bedInput,  setBedInput]  = useState(bed);
  const [wakeInput, setWakeInput] = useState(wake);

  const notifTime = active && BEDTIME_REMINDER_SUPPORTED ? computeNotifTime(bed) : null;

  const openSettings = () => {
    setBedInput(bed);
    setWakeInput(wake);
    setOpen(true);
  };

  const save = async () => {
    if (!TIME_RE.test(bedInput) || !TIME_RE.test(wakeInput)) {
      showAlert('형식 오류', '시간은 HH:MM 형식으로 입력해 주세요.\n예: 23:00, 06:30');
      return;
    }
    try {
      await onSave(bedInput, wakeInput);
    } catch {
      showAlert('오류', '수면 루틴을 저장하지 못했어요. 다시 시도해 주세요.');
      return;
    }
    setOpen(false);
    showAlert('저장 완료', BEDTIME_REMINDER_SUPPORTED
      ? `매일 ${computeNotifTime(bedInput)}에 취침 준비 알림이 울립니다. 🌙`
      : '수면 시간을 저장했어요. 🌙\n취침 준비 알림은 휴대폰 앱에서 울립니다.');
  };

  return (
    <>
      <TouchableOpacity style={s.sleepCompactRow} onPress={openSettings} activeOpacity={0.8}>
        <Moon size={15} color={active ? C.olive : C.textMuted} />
        <Text style={s.sleepCompactText}>
          {active
            ? `취침 ${bed} · 기상 ${wake}${notifTime ? `  · 알림 ${notifTime}` : ''}`
            : '수면 루틴 미설정 — 탭하여 설정'}
        </Text>
        <Settings size={13} color={C.textMuted} />
      </TouchableOpacity>

      <AppModal visible={open} animationType="slide" transparent={false} onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={s.modalSafe}>
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={() => setOpen(false)} style={s.modalCloseBtn}>
              <Text style={s.modalCloseTxt}>닫기</Text>
            </TouchableOpacity>
            <Text style={s.modalTitle}>수면 루틴 설정</Text>
            <View style={{ width: 44 }} />
          </View>

          <ScrollView contentContainerStyle={s.modalContent}>
            <View style={s.sleepInputCard}>
              <View style={{ marginBottom: 12 }}>
                <Moon size={20} color={C.olive} />
              </View>
              <Text style={s.sleepInputLabel}>취침 시간</Text>
              <TextInput
                style={s.sleepInput}
                value={bedInput}
                onChangeText={setBedInput}
                placeholder="23:00"
                placeholderTextColor={C.textMuted}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
              <Text style={s.sleepInputHint}>24시간 형식 (예: 23:00, 00:30)</Text>

              <View style={s.sleepDivider} />

              <Text style={s.sleepInputLabel}>기상 시간</Text>
              <TextInput
                style={s.sleepInput}
                value={wakeInput}
                onChangeText={setWakeInput}
                placeholder="06:00"
                placeholderTextColor={C.textMuted}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
              <Text style={s.sleepInputHint}>24시간 형식 (예: 06:00, 07:30)</Text>
            </View>

            {TIME_RE.test(bedInput) && (
              <View style={s.sleepPreviewBox}>
                <Text style={s.sleepPreviewText}>
                  {BEDTIME_REMINDER_SUPPORTED
                    ? `💡 매일 ${computeNotifTime(bedInput)}에 취침 준비 알림이 울립니다.`
                    : '💡 웹에서는 알림이 울리지 않아요. 휴대폰 앱에서 취침 30분 전에 알려 드려요.'}
                </Text>
              </View>
            )}

            <TouchableOpacity onPress={save} activeOpacity={0.85} style={{ borderRadius: 100, overflow: 'hidden' }}>
              <LinearGradient colors={['#4A5D73', '#29384D']} style={s.saveBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Text style={s.saveBtnText}>수면 루틴 저장하기</Text>
              </LinearGradient>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </AppModal>
    </>
  );
}
