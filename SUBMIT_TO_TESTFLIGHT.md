# TestFlight에 빌드 제출하기

## 🚨 문제: 빌드는 완료되었지만 TestFlight에 안 보임

**원인**: 빌드만 완료되고 App Store Connect에 제출되지 않았습니다.

**해결**: `eas submit` 명령어로 빌드를 제출해야 합니다.

---

## 📤 빌드 제출 방법

### 방법 1: 자동 제출 (권장)

```bash
eas submit --platform ios --profile production
```

이 명령어는:
1. 최근에 빌드된 .ipa 파일을 찾습니다
2. App Store Connect에 자동으로 업로드합니다
3. TestFlight에 표시되도록 처리합니다

### 방법 2: 특정 빌드 제출

특정 빌드를 제출하려면:
```bash
eas submit --platform ios --latest
```

또는 빌드 ID를 지정:
```bash
eas submit --platform ios --id [BUILD_ID]
```

---

## ✅ 제출 후 확인

1. **제출 완료 대기**
   - 제출이 완료되면 터미널에 성공 메시지가 표시됩니다
   - 약 5-10분 소요될 수 있습니다

2. **App Store Connect에서 확인**
   - https://appstoreconnect.apple.com 접속
   - "내 앱" → 앱 선택
   - "TestFlight" 탭 클릭
   - "iOS Builds" 섹션에서 빌드 확인
   - 빌드가 "처리 중" 상태로 표시됨

3. **처리 완료 대기**
   - Apple이 빌드를 처리하는데 약 10-30분 소요
   - 처리 완료되면 "Ready to Submit" 또는 "Ready to Test" 상태로 변경

---

## 🔍 현재 상황

- ✅ 빌드 완료: `.ipa` 파일 생성됨
- ❌ 제출 안 됨: App Store Connect에 업로드되지 않음
- ✅ 해결: `eas submit` 명령어 실행 필요

---

## 📝 제출 명령어 실행

터미널에서 다음 명령어를 실행하세요:

```bash
eas submit --platform ios --profile production
```

또는 최신 빌드를 자동으로 제출:

```bash
eas submit --platform ios --latest
```

---

## ⚠️ 주의사항

1. **제출 전 확인**
   - `eas.json`의 `ascAppId`가 올바른지 확인
   - App Store Connect에 앱이 생성되어 있는지 확인

2. **처리 시간**
   - 제출: 5-10분
   - Apple 처리: 10-30분
   - 총 소요 시간: 약 15-40분

3. **에러 발생 시**
   - `eas submit` 명령어 실행 시 에러 메시지 확인
   - App Store Connect에서 수동 업로드도 가능

---

## 🔄 수동 업로드 (대안)

자동 제출이 실패하면 수동으로 업로드할 수 있습니다:

1. App Store Connect → TestFlight → iOS Builds
2. "+" 버튼 클릭
3. `.ipa` 파일 선택하여 업로드
   - 파일 위치: EAS 대시보드에서 다운로드 가능
   - 또는 빌드 로그에서 다운로드 링크 확인


