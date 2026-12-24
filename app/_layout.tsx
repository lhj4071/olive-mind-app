import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';
import { LinearGradient } from 'expo-linear-gradient';
import { DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SQLiteProvider, defaultDatabaseDirectory, useSQLiteContext } from 'expo-sqlite';
import { Paths } from 'expo-file-system';
import * as Notifications from 'expo-notifications';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { initializeDatabase } from '../src/db/schema';
import { widgetTaskHandler } from '../widgets/WidgetTaskHandler';
import { supabase } from '../src/lib/supabase';
import { useAuthStore } from '../src/store/useAuthStore';
import { useAppStore } from '../src/store/useAppStore';
import { pullFromSupabase } from '../src/lib/syncService';
import { centeredColumn } from '../src/styles/layout';
import { markDbOpened, reopenApp, tryRecoverDbOpen } from '../src/lib/dbRecovery';
import { C } from '../src/styles/theme';
import AlertHost from '../src/components/AlertHost';

if (Platform.OS === 'android') {
  registerWidgetTaskHandler(widgetTaskHandler);
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ── 보호 라우팅 훅 ────────────────────────────────────────────────────────────
// session 확인 전(loaded=false)에는 라우팅하지 않아 깜빡임을 방지
function useProtectedRoute() {
  const { session, loaded } = useAuthStore();
  const segments = useSegments();
  const router   = useRouter();

  useEffect(() => {
    if (!loaded) return;

    const inAuth = segments[0] === '(auth)';

    if (!session && !inAuth) {
      router.replace('/(auth)/login');
    } else if (session && inAuth) {
      router.replace('/(tabs)');
    }
  }, [session, loaded, segments]);
}

// ── 내부 레이아웃 (훅은 Stack 하위에서 사용해야 함) ────────────────────────────
function InnerLayout() {
  const db = useSQLiteContext();
  const { setSession, setLoaded } = useAuthStore();

  useEffect(() => {
    // 앱 시작 시 저장된 세션을 복원 — onAuthStateChange 첫 이벤트가 INITIAL_SESSION
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setLoaded(true);

        // 로그인 또는 앱 재시작 시 Supabase → SQLite pull 후 스토어 갱신
        if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session) {
          pullFromSupabase(db)
            .then(() => useAppStore.getState().refresh(db))
            .catch(() => {});
        }
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    Notifications.requestPermissionsAsync().catch(() => {});
  }, []);

  useProtectedRoute();

  // 탭 묶음은 자체 레이아웃(사이드바 + 본문 열)을 가지므로 제외,
  // 나머지 화면(로그인·검사·목표 설정 등)은 넓은 화면에서 가운데 본문 열로.
  return (
    <Stack
      screenOptions={({ route }) => ({
        headerShown:  false,
        contentStyle: route.name === '(tabs)' ? undefined : centeredColumn,
      })}
    />
  );
}

// 내비게이션 배경을 투명하게 — 화면 뒤의 크림색 그라데이션이 넓은 화면 양옆까지 보이도록
const NAV_THEME = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: 'transparent' } };

// 저장소 준비 — 표(테이블) 만들기가 끝나면 복구 횟수를 지운다. (SQLiteProvider 가 같은 함수로 여기도록 모듈 수준)
async function onDatabaseInit(db: SQLiteDatabase): Promise<void> {
  await initializeDatabase(db);
  markDbOpened();
}
// 시간 제한(몇 초 안에 못 열면 새로고침)은 두지 않는다 — 느리게 열리는 중에 새로고침하면
// 기록 도중 끊기는 셈이라 오히려 이 문제를 일으킨다(2026-12 시험에서 확인).

// 저장소를 끝내 열지 못했을 때 — 빈 화면 대신 안내
function DbErrorScreen() {
  return (
    <View style={s.dbError}>
      <Text style={s.dbErrorTitle}>기록 저장소를 열지 못했어요</Text>
      <Text style={s.dbErrorDesc}>
        {Platform.OS === 'web'
          ? '브라우저가 갑자기 꺼진 뒤에 가끔 생기는 일이에요.\n브라우저 창을 모두 닫았다가 다시 열어 주세요.\n저장된 기록은 지워지지 않아요.'
          : '앱을 완전히 종료한 뒤 다시 열어 주세요.'}
      </Text>
      {Platform.OS === 'web' && (
        <TouchableOpacity style={s.dbErrorBtn} onPress={reopenApp} activeOpacity={0.85}>
          <Text style={s.dbErrorBtnText}>다시 열기</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function RootLayout() {
  // 저장소 열기 실패: 웹은 자동 새로고침으로 복구 시도, 안 되면 안내 화면 (예전엔 오류가 그대로 던져져 빈 화면)
  const [dbFailed, setDbFailed] = useState(false);
  const dbErrorHandled = useRef(false);
  const onDbError = useCallback((error: Error) => {
    if (dbErrorHandled.current) return;   // 렌더마다 불리므로 한 번만
    dbErrorHandled.current = true;
    console.error('[db] 저장소 열기 실패:', error);
    if (!tryRecoverDbOpen(error)) setTimeout(() => setDbFailed(true), 0);
  }, []);

  const dbDirectory = useMemo(() => {
    if (Platform.OS === 'ios') {
      const shared = Paths.appleSharedContainers['group.com.lhj4071.olivemind'];
      return shared?.uri ?? defaultDatabaseDirectory;
    }
    return defaultDatabaseDirectory;
  }, []);

  return (
    <GestureHandlerRootView style={s.root}>
      <LinearGradient
        colors={['#F6EAD8', '#EFE0CC', '#E9DCC8']}
        locations={[0, 0.52, 1]}
        style={s.root}
      >
        {/* 환경광 블롭 — Calm 앱 수준의 배경 깊이감 */}
        <View style={[s.blobTopRight, { pointerEvents: 'none' }]} />
        <View style={[s.blobBottomLeft, { pointerEvents: 'none' }]} />
        {dbFailed ? <DbErrorScreen /> : (
          <SQLiteProvider
            databaseName="olive-mind.db"
            directory={dbDirectory}
            onInit={onDatabaseInit}
            onError={onDbError}
          >
            <ThemeProvider value={NAV_THEME}>
              <InnerLayout />
            </ThemeProvider>
          </SQLiteProvider>
        )}
        {/* 웹 알림창 (showAlert) — 저장소가 안 열려도 뜨도록 바깥에 */}
        <AlertHost />
      </LinearGradient>
    </GestureHandlerRootView>
  );
}

const s = StyleSheet.create({
  // overflow hidden: 바깥으로 삐져나온 배경 원(blob)이 웹에서 가로 스크롤(문서 폭 530px)을 만들지 않도록
  root: { flex: 1, overflow: 'hidden' },
  dbError:        { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  dbErrorTitle:   { fontSize: 18, fontWeight: '600', color: C.text, marginBottom: 12, textAlign: 'center' },
  dbErrorDesc:    { fontSize: 14, color: C.textMuted, lineHeight: 22, textAlign: 'center', marginBottom: 24 },
  dbErrorBtn:     { backgroundColor: C.olive, borderRadius: 100, paddingVertical: 14, paddingHorizontal: 36 },
  dbErrorBtnText: { color: C.white, fontSize: 15, fontWeight: '600' },
  blobTopRight: {
    position:        'absolute',
    top:             -140,
    right:           -100,
    width:           340,
    height:          340,
    borderRadius:    170,
    backgroundColor: 'rgba(255, 205, 140, 0.22)',
  },
  blobBottomLeft: {
    position:        'absolute',
    bottom:          60,
    left:            -120,
    width:           280,
    height:          280,
    borderRadius:    140,
    backgroundColor: 'rgba(99, 119, 70, 0.10)',
  },
});
