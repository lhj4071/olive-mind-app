// 치료 목표가 있으면 주간 체크인으로 안내.
import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { C, s } from './homeStyles';

export default function CheckInCard({ goalCount }: { goalCount: number }) {
  if (goalCount <= 0) return null;
  return (
    <TouchableOpacity style={s.checkInCard} onPress={() => router.push('/goal-checkin' as any)} activeOpacity={0.85}>
      <View style={s.checkInLeft}>
        <Text style={s.checkInIcon}>🌿</Text>
        <View>
          <Text style={s.checkInTitle}>주간 체크인</Text>
          <Text style={s.checkInDesc}>{goalCount}개의 목표를 점검할 수 있어요</Text>
        </View>
      </View>
      <ChevronRight size={18} color={C.olive} />
    </TouchableOpacity>
  );
}
