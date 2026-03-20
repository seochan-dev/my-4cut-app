import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import ViewShot from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system/legacy';
import { getAuth } from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { app, db } from '../../../../firebaseConfig';
import QRCode from 'react-native-qrcode-svg';
import { Body, H1 } from '../../../components/Typography';
import { ColorSystem } from '../../../constants/ColorSystem';
import { logPhotoSavedToAlbum, logPhotoSharedViaQR } from '../../../utils/analytics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_SIZE = (SCREEN_WIDTH - 48) / 2;

export default function BoothResultScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const params = useLocalSearchParams();
  const viewShotRef = useRef<ViewShot>(null);
  
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  // 헤더 숨김
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // 파라미터에서 선택된 4장의 사진 URI 배열 가져오기
  useEffect(() => {
    if (params.photos) {
      try {
        const photos = JSON.parse(params.photos as string);
        if (Array.isArray(photos) && photos.length === 4) {
          setSelectedPhotos(photos);
        } else {
          Alert.alert('오류', '사진을 불러올 수 없습니다.');
          router.back();
        }
      } catch (error) {
        console.error('사진 파라미터 파싱 오류:', error);
        Alert.alert('오류', '사진을 불러올 수 없습니다.');
        router.back();
      }
    }
  }, [params.photos]);

  // 앨범에 저장하기
  const handleSaveToAlbum = async () => {
    if (!viewShotRef.current) {
      Alert.alert('오류', '이미지를 캡처할 수 없습니다.');
      return;
    }

    setIsSaving(true);
    try {
      // 미디어 라이브러리 권한 요청
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          '권한 필요',
          '앨범에 저장하기 위해 사진 접근 권한이 필요합니다.'
        );
        setIsSaving(false);
        return;
      }

      // ViewShot으로 이미지 캡처
      if (!viewShotRef.current || !viewShotRef.current.capture) {
        throw new Error('ViewShot ref가 없습니다.');
      }
      const uri = await viewShotRef.current.capture();
      if (!uri) {
        throw new Error('이미지 캡처 실패');
      }

      // 앨범에 저장
      await MediaLibrary.createAssetAsync(uri);
      // Analytics: 앨범에 저장 이벤트 추적
      await logPhotoSavedToAlbum();
      Alert.alert('완료', '앨범에 저장되었습니다.');
    } catch (error) {
      console.error('앨범 저장 오류:', error);
      Alert.alert('오류', '앨범에 저장하는데 실패했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  // QR 코드로 공유
  const handleShareWithQR = async () => {
    if (!viewShotRef.current) {
      Alert.alert('오류', '이미지를 캡처할 수 없습니다.');
      return;
    }

    setIsUploading(true);
    try {
      // ViewShot으로 이미지 캡처
      if (!viewShotRef.current || !viewShotRef.current.capture) {
        throw new Error('ViewShot ref가 없습니다.');
      }
      const uri = await viewShotRef.current.capture();
      if (!uri) {
        throw new Error('이미지 캡처 실패');
      }

      // Firebase Storage REST API로 직접 업로드 (expo-file-system 사용)
      const timestamp = Date.now();
      const fileName = `4cut_${timestamp}.jpg`;
      const bucket = 'my-4cut-service.firebasestorage.app';
      const uploadUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o?uploadType=media&name=uploads%2F${fileName}`;

      // expo-file-system uploadAsync 사용
      const uploadResult = await FileSystem.uploadAsync(uploadUrl, uri, {
        httpMethod: 'POST',
        uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
        headers: {
          'Content-Type': 'image/jpeg',
        },
      });

      if (uploadResult.status !== 200) {
        throw new Error(`업로드 실패: ${uploadResult.status}`);
      }

      const result = JSON.parse(uploadResult.body);
      const downloadURL = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(result.name)}?alt=media&token=${result.downloadTokens}`;

      // 현재 로그인한 사용자의 UID 가져오기
      const auth = getAuth(app);
      const user = auth.currentUser;
      
      if (!user) {
        throw new Error('로그인된 사용자를 찾을 수 없습니다.');
      }

      // Firestore에 데이터 저장
      await addDoc(collection(db, 'photos'), {
        userId: user.uid,
        imageUrl: downloadURL,
        createdAt: serverTimestamp(),
      });

      // Analytics: QR 코드로 공유 이벤트 추적
      await logPhotoSharedViaQR();
      // QR 코드 모달 표시
      setQrCodeUrl(downloadURL);
      setQrModalVisible(true);
    } catch (error) {
      console.error('업로드 오류:', error);
      Alert.alert('오류', '이미지 업로드에 실패했습니다.');
    } finally {
      setIsUploading(false);
    }
  };

  // 홈으로 가기
  const handleGoHome = () => {
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2x2 그리드 결과 View (ViewShot으로 캡처 가능) */}
        <ViewShot
          ref={viewShotRef}
          options={{ format: 'jpg', quality: 1 }}
          style={styles.viewShot}
        >
          <View style={styles.gridContainer}>
            <View style={styles.gridRow}>
              {[0, 1].map((index) => (
                <View key={index} style={styles.gridCell}>
                  {selectedPhotos[index] && (
                    <Image
                      source={{ uri: selectedPhotos[index] }}
                      style={styles.gridImage}
                      resizeMode="cover"
                    />
                  )}
                </View>
              ))}
            </View>
            <View style={styles.gridRow}>
              {[2, 3].map((index) => (
                <View key={index} style={styles.gridCell}>
                  {selectedPhotos[index] && (
                    <Image
                      source={{ uri: selectedPhotos[index] }}
                      style={styles.gridImage}
                      resizeMode="cover"
                    />
                  )}
                </View>
              ))}
            </View>
          </View>
        </ViewShot>
      </ScrollView>

      {/* 하단 버튼들 */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={handleSaveToAlbum}
          disabled={isSaving}
        >
          <Body style={styles.buttonText} color={ColorSystem.mainWhite}>
            {isSaving ? '저장 중...' : '앨범에 저장하기'}
          </Body>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.shareButton]}
          onPress={handleShareWithQR}
          disabled={isUploading}
        >
          <Body style={styles.buttonText} color={ColorSystem.mainWhite}>
            {isUploading ? '업로드 중...' : 'QR코드로 공유'}
          </Body>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.homeButton]}
          onPress={handleGoHome}
        >
          <Body style={styles.buttonText} color={ColorSystem.textPrimary}>
            홈으로 가기
          </Body>
        </TouchableOpacity>
      </View>

      {/* QR 코드 모달 */}
      <Modal
        visible={qrModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setQrModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <H1 style={styles.modalTitle}>QR 코드로 공유</H1>
            <Body style={styles.modalDescription} color={ColorSystem.textSecondary}>
              이 QR 코드를 스캔하면 네컷 사진을 확인할 수 있습니다.
            </Body>
            {qrCodeUrl && (
              <View style={styles.qrCodeContainer}>
                <QRCode
                  value={qrCodeUrl}
                  size={200}
                  color={ColorSystem.primaryColor}
                  backgroundColor={ColorSystem.mainWhite}
                />
              </View>
            )}
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setQrModalVisible(false)}
            >
              <Body style={styles.modalCloseButtonText} color={ColorSystem.mainWhite}>
                닫기
              </Body>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ColorSystem.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  viewShot: {
    backgroundColor: ColorSystem.mainWhite,
  },
  gridContainer: {
    backgroundColor: ColorSystem.mainWhite,
  },
  gridRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  gridCell: {
    width: GRID_SIZE,
    height: GRID_SIZE,
    marginHorizontal: 2,
    backgroundColor: ColorSystem.gray100,
    overflow: 'hidden',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: ColorSystem.border,
    gap: 12,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    backgroundColor: ColorSystem.primaryColor,
  },
  shareButton: {
    backgroundColor: ColorSystem.primaryColor,
  },
  homeButton: {
    backgroundColor: ColorSystem.gray200,
  },
  buttonText: {
    fontWeight: '600',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: ColorSystem.mainWhite,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
  },
  modalTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  modalDescription: {
    marginBottom: 24,
    textAlign: 'center',
  },
  qrCodeContainer: {
    padding: 16,
    backgroundColor: ColorSystem.mainWhite,
    borderRadius: 8,
    marginBottom: 24,
  },
  modalCloseButton: {
    backgroundColor: ColorSystem.primaryColor,
    paddingVertical: 12,
    paddingHorizontal: 48,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  modalCloseButtonText: {
    fontWeight: '600',
  },
});

