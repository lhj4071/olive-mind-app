// 팝업창 — react-native 의 Modal 대신 언제나 이것을 쓴다.
//   좁은 화면 : Modal 그대로 (앱과 똑같음)
//   넓은 화면 : 양옆을 어둡게 하고, 내용은 가운데 본문 열(LAYOUT.CONTENT_MAX) 안에만
// 전체 화면형(transparent=false)도, 반투명 시트형(transparent)도 같은 규칙을 따른다.
import React from 'react';
import { Modal, StyleSheet, View, type ModalProps } from 'react-native';
import { LAYOUT, useLayout } from '../styles/layout';
import { C } from '../styles/theme';

export default function AppModal({ children, transparent, ...rest }: ModalProps) {
  const { isWide } = useLayout();

  if (!isWide) {
    return <Modal transparent={transparent} {...rest}>{children}</Modal>;
  }

  return (
    <Modal {...rest} transparent>
      <View style={st.backdrop}>
        <View style={[st.column, !transparent && st.opaque]}>{children}</View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(52,55,44,0.38)' },
  column:   { flex: 1, width: '100%', maxWidth: LAYOUT.CONTENT_MAX, overflow: 'hidden' },
  opaque:   { backgroundColor: C.bg },
});
