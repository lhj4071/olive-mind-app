// 불안 7점 이상일 때 호흡법(도구함)으로 안내.
import { router } from 'expo-router';
import { ChevronRight, Wind } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { C, s } from './homeStyles';

export default function AnxietyBanner({ anxiety }: { anxiety: number }) {
  if (anxiety < 7) return null;
  return (
    <TouchableOpacity style={s.anxietyBanner} onPress={() => router.navigate('/(tabs)/tools')} activeOpacity={0.85}>
      <View style={s.anxietyBannerLeft}>
        <Wind size={18} color={C.oliveDark} />
        <View style={{ flex: 1 }}>
          <Text style={s.anxietyBannerTitle}>많이 힘드시군요</Text>
          <Text style={s.anxietyBannerDesc}>4-6 호흡법을 시도해 보시겠어요?</Text>
        </View>
      </View>
      <ChevronRight size={16} color={C.oliveDark} />
    </TouchableOpacity>
  );
}
