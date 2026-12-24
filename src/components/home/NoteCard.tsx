// 오늘의 한 줄 메모.
import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { C, s } from './homeStyles';

export default function NoteCard({ note, onChange }: { note: string; onChange: (t: string) => void }) {
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>오늘의 한 줄</Text>
      <TextInput
        style={s.input}
        placeholder="오늘 무슨 일이 있었나요?"
        placeholderTextColor={C.textMuted}
        value={note}
        onChangeText={onChange}
        multiline
        numberOfLines={4}
        maxLength={300}
        textAlignVertical="top"
      />
      <Text style={s.charCount}>{note.length} / 300</Text>
    </View>
  );
}
