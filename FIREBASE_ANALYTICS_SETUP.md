# Firebase Analytics 설정 가이드

이 문서는 Expo(React Native) 앱에 Firebase Analytics를 연동하는 방법을 설명합니다.

## 📦 설치된 패키지

- `@react-native-firebase/app`: Firebase 앱 초기화
- `@react-native-firebase/analytics`: Firebase Analytics

## 🔧 설정 완료 사항

### 1. app.json 설정
- `@react-native-firebase/app` 플러그인이 추가되었습니다.

### 2. Analytics 유틸리티
- `app/utils/analytics.ts` 파일에 Analytics 함수들이 구현되었습니다.

### 3. 앱 초기화
- `app/_layout.tsx`에서 Analytics가 자동으로 초기화됩니다.

## 📱 iOS / Android 네이티브 설정

**중요**: Firebase에서는 iOS와 Android를 하나의 앱으로 묶지 않고, 각각 별도의 앱으로 등록해야 합니다. 따라서 iOS용과 Android용 설정 파일을 각각 다운로드하고 배치해야 합니다.

### iOS 설정

#### 1단계: Firebase Console에서 iOS 앱 등록

1. **Firebase Console 접속**
   - https://console.firebase.google.com/ 접속
   - 프로젝트 선택: `my-4cut-service`

2. **iOS 앱 추가**
   - 프로젝트 설정(톱니바퀴 아이콘) → 일반 탭
   - "내 앱" 섹션에서 "iOS 앱 추가" 버튼 클릭
   - **Bundle ID 입력**: `com.chanscompany.my4cutapp` (app.json의 `ios.bundleIdentifier`와 동일해야 함)
   - 앱 닉네임 입력 (예: "나만의 네컷 iOS")
   - "앱 등록" 클릭

3. **GoogleService-Info.plist 다운로드**
   - 등록 완료 후 `GoogleService-Info.plist` 파일 다운로드 버튼 클릭
   - 파일을 다운로드합니다.

#### 2단계: 프로젝트에 파일 배치

1. **파일 위치**
   - 다운로드한 `GoogleService-Info.plist` 파일을 프로젝트 루트 디렉토리에 배치합니다.
   - 경로: `/Users/chan/my-4cut-app/GoogleService-Info.plist`

2. **app.json 설정 확인**
   - `app.json`의 `ios.googleServicesFile` 필드가 `"./GoogleService-Info.plist"`로 설정되어 있는지 확인합니다.
   - ✅ 이미 설정되어 있습니다.

3. **EAS Build 시 자동 처리**
   - Expo managed workflow에서는 EAS Build 시 자동으로 iOS 프로젝트에 파일이 복사됩니다.
   - 별도의 수동 작업이 필요 없습니다.

### Android 설정

#### 1단계: Firebase Console에서 Android 앱 등록

1. **Firebase Console 접속**
   - https://console.firebase.google.com/ 접속
   - 프로젝트 선택: `my-4cut-service`

2. **Android 앱 추가**
   - 프로젝트 설정(톱니바퀴 아이콘) → 일반 탭
   - "내 앱" 섹션에서 "Android 앱 추가" 버튼 클릭
   - **Android 패키지 이름 입력**: `com.chanscompany.my4cutapp` (app.json의 `android.package`와 동일해야 함)
   - 앱 닉네임 입력 (예: "나만의 네컷 Android")
   - "앱 등록" 클릭

3. **google-services.json 다운로드**
   - 등록 완료 후 `google-services.json` 파일 다운로드 버튼 클릭
   - 파일을 다운로드합니다.

#### 2단계: 프로젝트에 파일 배치

1. **파일 위치**
   - 다운로드한 `google-services.json` 파일을 프로젝트 루트 디렉토리에 배치합니다.
   - 경로: `/Users/chan/my-4cut-app/google-services.json`

2. **app.json 설정 확인**
   - `app.json`의 `android.googleServicesFile` 필드가 `"./google-services.json"`로 설정되어 있는지 확인합니다.
   - ✅ 이미 설정되어 있습니다.

3. **EAS Build 시 자동 처리**
   - Expo managed workflow에서는 EAS Build 시 자동으로 Android 프로젝트에 파일이 복사됩니다.
   - 별도의 수동 작업이 필요 없습니다.

### ✅ 설정 완료 확인

다음 파일들이 프로젝트 루트에 있는지 확인하세요:

```
/Users/chan/my-4cut-app/
├── GoogleService-Info.plist    ← iOS용 (필수)
├── google-services.json         ← Android용 (필수)
├── app.json                     ← 설정 파일
└── ...
```

**중요 체크리스트:**
- [ ] iOS 앱이 Firebase Console에 등록되어 있음
- [ ] Android 앱이 Firebase Console에 등록되어 있음
- [ ] `GoogleService-Info.plist` 파일이 프로젝트 루트에 있음
- [ ] `google-services.json` 파일이 프로젝트 루트에 있음
- [ ] `app.json`에 두 파일의 경로가 올바르게 설정되어 있음

## 🎯 핵심 이벤트 6개

다음 6개의 핵심 이벤트가 정의되어 있으며, 앱의 주요 화면에 자동으로 추적됩니다:

### 1. `user_signup` - 회원가입
- **위치**: `app/features/auth/screens/LoginScreen.tsx`
- **호출 시점**: 사용자가 회원가입을 완료했을 때
- **파라미터**: `method` (기본값: 'email')

```typescript
import { logSignUp } from '../../../utils/analytics';
await logSignUp('email');
```

### 2. `user_login` - 로그인
- **위치**: `app/features/auth/screens/LoginScreen.tsx`
- **호출 시점**: 사용자가 로그인에 성공했을 때
- **파라미터**: `method` (기본값: 'email')

```typescript
import { logLogin } from '../../../utils/analytics';
await logLogin('email');
```

### 3. `camera_session_start` - 카메라 촬영 시작
- **위치**: `app/features/cameraBooth/screens/CameraBoothScreen.tsx`
- **호출 시점**: 카메라 권한이 허용되고 촬영 준비가 완료되었을 때
- **파라미터**: `timestamp`

```typescript
import { logCameraSessionStart } from '../../../utils/analytics';
await logCameraSessionStart();
```

### 4. `photo_capture_complete` - 사진 촬영 완료
- **위치**: `app/features/cameraBooth/screens/CameraBoothScreen.tsx`
- **호출 시점**: 6장의 사진을 모두 촬영했을 때
- **파라미터**: `photo_count` (기본값: 6), `timestamp`

```typescript
import { logPhotoCaptureComplete } from '../../../utils/analytics';
await logPhotoCaptureComplete(6);
```

### 5. `photo_saved_to_album` - 앨범에 저장
- **위치**: `app/features/boothResult/screens/BoothResultScreen.tsx`
- **호출 시점**: 사용자가 네컷 사진을 앨범에 저장했을 때
- **파라미터**: `timestamp`

```typescript
import { logPhotoSavedToAlbum } from '../../../utils/analytics';
await logPhotoSavedToAlbum();
```

### 6. `photo_shared_via_qr` - QR 코드로 공유
- **위치**: `app/features/boothResult/screens/BoothResultScreen.tsx`
- **호출 시점**: 사용자가 QR 코드를 생성하여 공유했을 때
- **파라미터**: `timestamp`

```typescript
import { logPhotoSharedViaQR } from '../../../utils/analytics';
await logPhotoSharedViaQR();
```

## 🔍 이벤트 확인 방법

### 1. Firebase Console에서 확인
1. Firebase Console → Analytics → Events
2. 실시간 이벤트는 "Realtime" 탭에서 확인 가능
3. 과거 이벤트는 "Events" 탭에서 확인 가능 (최대 24시간 소요)

### 2. DebugView 사용 (개발 중)
개발 중에는 DebugView를 사용하여 실시간으로 이벤트를 확인할 수 있습니다:

**iOS:**
```bash
# Xcode에서 실행 시 자동으로 DebugView에 표시됩니다.
```

**Android:**
```bash
adb shell setprop debug.firebase.analytics.app com.chanscompany.my4cutapp
```

## 📊 추가 기능

### 화면 조회 추적
- `app/_layout.tsx`에서 자동으로 화면 조회를 추적합니다.
- 각 화면 이동 시 `logScreenView`가 자동으로 호출됩니다.

### 사용자 ID 설정
- 로그인 시 자동으로 사용자 ID가 Analytics에 설정됩니다.
- 로그아웃 시 사용자 ID가 제거됩니다.

### 커스텀 이벤트
필요한 경우 커스텀 이벤트를 추가할 수 있습니다:

```typescript
import { logCustomEvent } from './utils/analytics';

await logCustomEvent('custom_event_name', {
  param1: 'value1',
  param2: 123,
});
```

## 🚀 빌드 및 배포

### EAS Build 사용 시
1. `eas build --platform ios --profile production`
2. `eas build --platform android --profile production`

빌드 전에 다음 파일들이 올바른 위치에 있는지 확인하세요:
- iOS: `ios/GoogleService-Info.plist`
- Android: `android/app/google-services.json`

### 로컬 빌드 시
네이티브 파일들을 수동으로 추가해야 합니다.

## ⚠️ 주의사항

1. **개발 환경**: 개발 중에는 이벤트가 즉시 표시되지 않을 수 있습니다. 최대 24시간 소요됩니다.
2. **프로덕션**: 프로덕션 빌드에서만 정확한 데이터가 수집됩니다.
3. **네이티브 파일**: iOS와 Android 네이티브 파일이 올바른 위치에 있어야 Analytics가 작동합니다.

## 📝 참고 자료

- [Firebase Analytics 문서](https://firebase.google.com/docs/analytics)
- [React Native Firebase 문서](https://rnfirebase.io/)
- [Expo Firebase 설정](https://docs.expo.dev/guides/using-firebase/)

