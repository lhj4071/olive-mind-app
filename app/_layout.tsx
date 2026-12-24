import { useEffect, useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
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

export default function RootLayout() {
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
        <View style={s.blobTopRight} pointerEvents="none" />
        <View style={s.blobBottomLeft} pointerEvents="none" />
        <SQLiteProvider
          databaseName="olive-mind.db"
          directory={dbDirectory}
          onInit={initializeDatabase}
        >
          <ThemeProvider value={NAV_THEME}>
            <InnerLayout />
          </ThemeProvider>
        </SQLiteProvider>
      </LinearGradient>
    </GestureHandlerRootView>
  );
}

const s = StyleSheet.create({
  // overflow hidden: 바깥으로 삐져나온 배경 원(blob)이 웹에서 가로 스크롤(문서 폭 530px)을 만들지 않도록
  root: { flex: 1, overflow: 'hidden' },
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
