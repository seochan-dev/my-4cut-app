/**
 * Firebase Analytics 유틸리티
 * 
 * 이 파일은 Firebase Analytics를 초기화하고 이벤트를 추적하는 함수들을 제공합니다.
 * iOS와 Android 모두에서 작동합니다.
 */

import analytics from '@react-native-firebase/analytics';

/**
 * Analytics 초기화
 * 앱 시작 시 한 번 호출합니다.
 */
export const initializeAnalytics = async () => {
  try {
    // Analytics 자동 수집 활성화 (기본적으로 활성화되어 있음)
    await analytics().setAnalyticsCollectionEnabled(true);
    console.log('Firebase Analytics initialized');
  } catch (error) {
    console.error('Analytics initialization error:', error);
  }
};

/**
 * 화면 조회 이벤트 추적
 * @param screenName 화면 이름
 * @param screenClass 화면 클래스 (선택사항)
 */
export const logScreenView = async (screenName: string, screenClass?: string) => {
  try {
    await analytics().logScreenView({
      screen_name: screenName,
      screen_class: screenClass || screenName,
    });
  } catch (error) {
    console.error('Screen view logging error:', error);
  }
};

/**
 * 사용자 속성 설정
 * @param name 속성 이름
 * @param value 속성 값
 */
export const setUserProperty = async (name: string, value: string) => {
  try {
    await analytics().setUserProperty(name, value);
  } catch (error) {
    console.error('User property setting error:', error);
  }
};

/**
 * 사용자 ID 설정
 * @param userId 사용자 ID
 */
export const setUserId = async (userId: string | null) => {
  try {
    await analytics().setUserId(userId);
  } catch (error) {
    console.error('User ID setting error:', error);
  }
};

// ============================================
// 핵심 이벤트 정의 및 추적 함수
// ============================================

/**
 * 1. 회원가입 이벤트
 * 사용자가 회원가입을 완료했을 때 호출
 * 
 * @example
 * logSignUp('email');
 */
export const logSignUp = async (method: string = 'email') => {
  try {
    await analytics().logEvent('user_signup', {
      method: method,
    });
    console.log('Event logged: user_signup');
  } catch (error) {
    console.error('Sign up event logging error:', error);
  }
};

/**
 * 2. 로그인 이벤트
 * 사용자가 로그인했을 때 호출
 * 
 * @example
 * logLogin('email');
 */
export const logLogin = async (method: string = 'email') => {
  try {
    await analytics().logEvent('user_login', {
      method: method,
    });
    console.log('Event logged: user_login');
  } catch (error) {
    console.error('Login event logging error:', error);
  }
};

/**
 * 3. 카메라 촬영 시작 이벤트
 * 사용자가 카메라 촬영을 시작했을 때 호출
 * 
 * @example
 * logCameraSessionStart();
 */
export const logCameraSessionStart = async () => {
  try {
    await analytics().logEvent('camera_session_start', {
      timestamp: new Date().toISOString(),
    });
    console.log('Event logged: camera_session_start');
  } catch (error) {
    console.error('Camera session start event logging error:', error);
  }
};

/**
 * 4. 사진 촬영 완료 이벤트
 * 사용자가 6장의 사진을 모두 촬영했을 때 호출
 * 
 * @example
 * logPhotoCaptureComplete(6);
 */
export const logPhotoCaptureComplete = async (photoCount: number = 6) => {
  try {
    await analytics().logEvent('photo_capture_complete', {
      photo_count: photoCount,
      timestamp: new Date().toISOString(),
    });
    console.log('Event logged: photo_capture_complete');
  } catch (error) {
    console.error('Photo capture complete event logging error:', error);
  }
};

/**
 * 5. 앨범에 저장 이벤트
 * 사용자가 네컷 사진을 앨범에 저장했을 때 호출
 * 
 * @example
 * logPhotoSavedToAlbum();
 */
export const logPhotoSavedToAlbum = async () => {
  try {
    await analytics().logEvent('photo_saved_to_album', {
      timestamp: new Date().toISOString(),
    });
    console.log('Event logged: photo_saved_to_album');
  } catch (error) {
    console.error('Photo saved to album event logging error:', error);
  }
};

/**
 * 6. QR 코드로 공유 이벤트
 * 사용자가 QR 코드를 통해 네컷 사진을 공유했을 때 호출
 * 
 * @example
 * logPhotoSharedViaQR();
 */
export const logPhotoSharedViaQR = async () => {
  try {
    await analytics().logEvent('photo_shared_via_qr', {
      timestamp: new Date().toISOString(),
    });
    console.log('Event logged: photo_shared_via_qr');
  } catch (error) {
    console.error('Photo shared via QR event logging error:', error);
  }
};

// ============================================
// 추가 유틸리티 함수
// ============================================

/**
 * 커스텀 이벤트 로깅
 * @param eventName 이벤트 이름
 * @param params 이벤트 파라미터
 */
export const logCustomEvent = async (eventName: string, params?: Record<string, any>) => {
  try {
    await analytics().logEvent(eventName, params || {});
    console.log(`Event logged: ${eventName}`, params);
  } catch (error) {
    console.error(`Custom event logging error (${eventName}):`, error);
  }
};

/**
 * Analytics 수집 활성화/비활성화
 * @param enabled 활성화 여부
 */
export const setAnalyticsEnabled = async (enabled: boolean) => {
  try {
    await analytics().setAnalyticsCollectionEnabled(enabled);
  } catch (error) {
    console.error('Analytics collection setting error:', error);
  }
};

