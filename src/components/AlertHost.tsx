// 웹 알림창 — showAlert(src/lib/alert.web.ts)로 들어온 것을 앱 디자인에 맞춘 창으로 하나씩 띄운다.
// app/_layout.tsx 맨 바깥에 한 번만 둔다. 앱(iOS·Android)은 기본 Alert 를 쓰므로 여기엔 아무것도 오지 않는다.
//
// AppModal 대신 Modal 을 바로 쓴다: 알림창은 어느 폭에서나 화면 가운데 작은 상자라서
// 가운데 본문 열 규칙이 필요 없고, 다른 팝업창이 열려 있어도 그 위에 떠야 하기 때문.
// (react-native-web 의 Modal 은 나중에 붙은 것이 위에 오므로, 알림이 있을 때만 붙인다.)
//
// 키보드: Esc = 취소 버튼(없고 버튼이 하나면 그 버튼), Enter = 실행 버튼.
// 바깥(어두운 곳)을 눌러서는 닫지 않는다 — 위기 안내 같은 알림을 실수로 놓치지 않도록.
import { useEffect, useSyncExternalStore } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, type AlertButton } from 'react-native';
import { currentAlert, dismissAlert, subscribeAlerts } from '../lib/alertQueue';
import { C, T } from '../styles/theme';

export default function AlertHost() {
  const alert = useSyncExternalStore(subscribeAlerts, currentAlert, currentAlert);

  const buttons  = alert?.buttons ?? [];
  const cancel   = buttons.find(b => b.style === 'cancel');
  const actions  = buttons.filter(b => b.style !== 'cancel');
  const primary  = actions[actions.length - 1];
  // 취소는 앞(왼쪽·위)에, 실행은 뒤에 — 앱 Alert 와 같은 순서
  const ordered  = cancel ? [cancel, ...actions] : actions;
  const stacked  = ordered.length > 2;
  const escapeTo = cancel ?? (buttons.length === 1 ? buttons[0] : undefined);

  useEffect(() => {
    if (!alert || Platform.OS !== 'web' || !primary) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); dismissAlert(alert.id, primary); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [alert, primary]);

  if (!alert) return null;

  const press = (b: AlertButton) => dismissAlert(alert.id, b);

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={() => { if (escapeTo) press(escapeTo); }}
    >
      <View style={s.backdrop}>
        <View style={s.card} role="alertdialog" aria-modal aria-label={alert.title}>
          <Text style={s.title}>{alert.title}</Text>
          {!!alert.message && <Text style={s.message}>{alert.message}</Text>}

          <View style={[s.buttons, stacked && s.buttonsStacked]}>
            {ordered.map((b, i) => {
              const isCancel      = b.style === 'cancel';
              const isDestructive = b.style === 'destructive';
              const isPrimary     = b === primary;
              return (
                <Pressable
                  key={`${i}-${b.text}`}
                  onPress={() => press(b)}
                  role="button"
                  style={({ pressed, hovered, focused }: { pressed: boolean; hovered?: boolean; focused?: boolean }) => [
                    s.btn,
                    !stacked && s.btnRow,
                    isCancel || !isPrimary ? s.btnQuiet : s.btnFilled,
                    isPrimary && isDestructive && s.btnDanger,
                    (pressed || hovered) && s.btnPressed,
                    s.btnOutline, focused && s.btnFocused,
                  ]}
                >
                  <Text
                    style={[
                      s.btnText,
                      isPrimary && !isCancel ? s.btnTextFilled : s.btnTextQuiet,
                      !isPrimary && isDestructive && s.btnTextDanger,
                    ]}
                    numberOfLines={1}
                  >
                    {b.text ?? '확인'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex:            1,
    alignItems:      'center',
    justifyContent:  'center',
    padding:         T.space.lg,
    backgroundColor: 'rgba(52,55,44,0.38)',
  },
  card: {
    width:             '100%',
    maxWidth:          340,
    backgroundColor:   '#FFFCF7',
    borderRadius:      T.radius.lg,
    borderWidth:       1,
    borderColor:       C.border,
    paddingTop:        T.space.lg + 4,
    paddingHorizontal: T.space.lg,
    paddingBottom:     T.space.lg - 4,
    ...T.shadow.xl,
  },
  title:   { ...T.typo.h2, color: C.text, textAlign: 'center' },
  message: { ...T.typo.body, color: C.textMuted, textAlign: 'center', marginTop: T.space.sm },

  buttons:        { flexDirection: 'row', gap: T.space.sm, marginTop: T.space.lg },
  buttonsStacked: { flexDirection: 'column' },
  btn: {
    minHeight:         46,
    borderRadius:      T.radius.round,
    alignItems:        'center',
    justifyContent:    'center',
    paddingHorizontal: T.space.md,
  },
  btnRow:     { flex: 1 },
  btnFilled:  { backgroundColor: C.olive },
  btnDanger:  { backgroundColor: C.danger },
  btnQuiet:   { backgroundColor: C.oliveFaded },
  btnPressed: { opacity: 0.82 },
  // 키보드 포커스 테두리: 브라우저 기본(주황) 대신 올리브색 (웹 전용 스타일)
  btnOutline: { outlineStyle: 'none' } as object,
  btnFocused: { outlineStyle: 'solid', outlineWidth: 2, outlineColor: C.olive, outlineOffset: 2 } as object,

  btnText:       { fontSize: 15, fontWeight: '600' },
  btnTextFilled: { color: C.white },
  btnTextQuiet:  { color: C.oliveDark },
  btnTextDanger: { color: C.danger },
});
