import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter, useNavigation } from 'expo-router';
import { H1, Body } from '../../../components/Typography';
import { ColorSystem } from '../../../constants/ColorSystem';
import { logCameraSessionStart, logPhotoCaptureComplete } from '../../../utils/analytics';

const TOTAL_PHOTOS = 6;
const COUNTDOWN_SECONDS = 5;

export default function CameraBoothScreen() {
  const navigation = useNavigation();
  const [permission, requestPermission] = useCameraPermissions();
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [currentPhoto, setCurrentPhoto] = useState(1);
  const [takenPhotos, setTakenPhotos] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();

  // 헤더 숨김
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // 카메라 준비 확인
  useEffect(() => {
    if (permission?.granted) {
      // 카메라가 준비될 시간을 줌
      const timer = setTimeout(() => {
        setIsCameraReady(true);
        // Analytics: 카메라 촬영 시작 이벤트 추적
        logCameraSessionStart();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [permission?.granted]);

  // 카운트다운 타이머
  useEffect(() => {
    if (!permission?.granted || !isCameraReady || isCapturing || currentPhoto > TOTAL_PHOTOS) {
      return;
    }

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // 카운트다운이 0이 되면 자동 촬영 (약간의 딜레이 추가)
      setTimeout(() => {
        takePicture();
      }, 100);
    }
  }, [countdown, permission?.granted, isCameraReady, isCapturing, currentPhoto]);

  // 촬영 완료 후 다음 촬영으로 이동
  useEffect(() => {
    if (takenPhotos.length === TOTAL_PHOTOS) {
      // Analytics: 사진 촬영 완료 이벤트 추적
      logPhotoCaptureComplete(TOTAL_PHOTOS);
      // 6장 모두 촬영 완료
      navigateToBoothSelect();
    } else if (takenPhotos.length > 0 && takenPhotos.length < TOTAL_PHOTOS) {
      // 다음 촬영 준비
      setCurrentPhoto(takenPhotos.length + 1);
      setCountdown(COUNTDOWN_SECONDS);
      setIsCapturing(false);
      // 카메라 준비 상태 재확인
      setIsCameraReady(false);
      setTimeout(() => {
        setIsCameraReady(true);
      }, 500);
    }
  }, [takenPhotos]);

  const takePicture = async () => {
    if (!cameraRef.current || isCapturing || !isCameraReady) {
      return;
    }

    setIsCapturing(true);
    try {
      // 카메라가 완전히 준비될 때까지 약간 대기
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        base64: false,
      });

      if (photo?.uri) {
        setTakenPhotos((prev) => [...prev, photo.uri]);
      } else {
        throw new Error('사진 URI를 가져올 수 없습니다.');
      }
    } catch (error) {
      console.error('사진 촬영 실패:', error);
      Alert.alert('오류', '사진 촬영에 실패했습니다. 다시 시도해주세요.');
      setIsCapturing(false);
      // 실패 시 다음 촬영으로 넘어가기 위해 카운트다운 재시작
      setCountdown(COUNTDOWN_SECONDS);
    }
  };

  const navigateToBoothSelect = () => {
    // 6장의 사진 URI를 라우터 파라미터로 전달
    router.push({
      pathname: '/boothSelect',
      params: {
        photos: JSON.stringify(takenPhotos),
      },
    });
  };

  const handleRequestPermission = async () => {
    const result = await requestPermission();
    if (!result.granted) {
      Alert.alert(
        '권한 필요',
        '카메라 권한이 필요합니다. 설정에서 권한을 허용해주세요.'
      );
    }
  };

  // 권한이 없을 때
  if (!permission) {
    return (
      <View style={styles.container}>
        <Body>카메라 권한을 확인하는 중...</Body>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.permissionContainer}>
          <H1 style={styles.permissionTitle}>카메라 권한이 필요합니다</H1>
          <Body style={styles.permissionText} color={ColorSystem.textSecondary}>
            사진 촬영을 위해 카메라 권한이 필요합니다.
          </Body>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={handleRequestPermission}
          >
            <Body style={styles.permissionButtonText} color={ColorSystem.mainWhite}>
              권한 요청
            </Body>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="front"
      >
        {/* 상단 카운트다운 타이머 */}
        <View style={styles.countdownContainer}>
          <H1 style={styles.countdownText} color={ColorSystem.mainWhite}>
            {countdown}
          </H1>
        </View>

        {/* 하단 촬영 순서 및 바로 촬영 버튼 */}
        <View style={styles.bottomContainer}>
          <Body style={styles.photoCounter} color={ColorSystem.mainWhite}>
            {currentPhoto} / {TOTAL_PHOTOS}
          </Body>
          <TouchableOpacity
            style={[styles.captureButton, isCapturing && styles.captureButtonDisabled]}
            onPress={takePicture}
            disabled={isCapturing || !isCameraReady}
          >
            <Body style={styles.captureButtonText} color={ColorSystem.mainWhite}>
              {isCapturing ? '촬영 중...' : '바로 촬영하기'}
            </Body>
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ColorSystem.backgroundDark,
  },
  camera: {
    flex: 1,
  },
  countdownContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  countdownText: {
    fontSize: 72,
    fontWeight: '700',
    lineHeight: 80,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    includeFontPadding: false,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoCounter: {
    fontSize: 24,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  captureButton: {
    marginTop: 20,
    backgroundColor: ColorSystem.primaryColor,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonText: {
    fontWeight: '600',
    fontSize: 16,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  permissionTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  permissionText: {
    marginBottom: 32,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: ColorSystem.primaryColor,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionButtonText: {
    fontWeight: '600',
  },
});

