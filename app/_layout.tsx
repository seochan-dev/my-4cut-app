import '../firebaseConfig'; // Firebase 초기화
import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { app } from '../firebaseConfig';
import { initializeAnalytics, setUserId, logScreenView } from './utils/analytics';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Firebase Analytics 초기화
    initializeAnalytics();
    
    const auth = getAuth(app);
    
    // 인증 상태 변화 감지
    const unsubscribe = onAuthStateChanged(auth, async (user: User | null) => {
      setIsAuthenticated(!!user);
      
      // Analytics에 사용자 ID 설정
      if (user) {
        await setUserId(user.uid);
      } else {
        await setUserId(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // 인증 상태가 아직 확인되지 않았으면 대기
    if (isAuthenticated === null) {
      return;
    }

    const inAuthGroup = segments[0] === 'auth';
    const inProtectedRoute = !inAuthGroup && segments[0] !== undefined;

    // 로그인되지 않은 경우
    if (!isAuthenticated && inProtectedRoute) {
      // 인증이 필요한 화면에 접근 시도 시 /auth로 리다이렉트
      router.replace('/auth');
    }
    // 로그인된 경우
    else if (isAuthenticated && inAuthGroup) {
      // 로그인 화면에 있으면 홈으로 이동
      router.replace('/');
    }
  }, [isAuthenticated, segments]);

  // 화면 조회 추적
  useEffect(() => {
    const screenName = segments[0] || 'home';
    logScreenView(screenName);
  }, [segments]);

  return (
    <Stack>
      <Stack.Screen name="index" />
      <Stack.Screen name="auth" />
      <Stack.Screen name="gallery" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="cameraBooth" />
      <Stack.Screen name="boothSelect" />
      <Stack.Screen name="boothResult" />
    </Stack>
  );
}

