import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { app, db } from '../../../../firebaseConfig';
import { H1, Body } from '../../../components/Typography';
import { ColorSystem } from '../../../constants/ColorSystem';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_ITEM_SIZE = (SCREEN_WIDTH - 48) / 2; // 2열 그리드, 양쪽 패딩 24씩

interface PhotoData {
  id: string;
  userId: string;
  imageUrl: string;
  createdAt: Timestamp;
}

export default function GalleryScreen() {
  const navigation = useNavigation();
  const [photos, setPhotos] = useState<PhotoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoData | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // 헤더 숨김
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // Firestore에서 현재 사용자의 사진 조회
  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        const auth = getAuth(app);
        const user = auth.currentUser;

        if (!user) {
          setLoading(false);
          return;
        }

        // 현재 사용자의 UID로 필터링하고 최신순으로 정렬
        const photosRef = collection(db, 'photos');
        const q = query(
          photosRef,
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const photosData: PhotoData[] = [];

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          photosData.push({
            id: doc.id,
            userId: data.userId,
            imageUrl: data.imageUrl,
            createdAt: data.createdAt as Timestamp,
          });
        });

        setPhotos(photosData);
      } catch (error) {
        console.error('사진 조회 오류:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPhotos();
  }, []);

  // 사진 클릭 핸들러
  const handlePhotoPress = (photo: PhotoData) => {
    setSelectedPhoto(photo);
    setModalVisible(true);
  };

  // 모달 닫기
  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedPhoto(null);
  };

  // 그리드 아이템 렌더링
  const renderGridItem = ({ item }: { item: PhotoData }) => (
    <TouchableOpacity
      style={styles.gridItem}
      onPress={() => handlePhotoPress(item)}
      activeOpacity={0.8}
    >
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.gridImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={ColorSystem.primaryColor} />
        <Body style={styles.loadingText} color={ColorSystem.textSecondary}>
          사진을 불러오는 중...
        </Body>
      </View>
    );
  }

  if (photos.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <H1 style={styles.emptyTitle}>저장된 사진이 없습니다</H1>
        <Body style={styles.emptyText} color={ColorSystem.textSecondary}>
          네컷 사진을 촬영하고 공유하면 여기에 표시됩니다.
        </Body>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <H1 style={styles.headerTitle}>나만의 갤러리</H1>
        <Body style={styles.headerCount} color={ColorSystem.textSecondary}>
          {photos.length}장
        </Body>
      </View>

      <FlatList
        data={photos}
        renderItem={renderGridItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.gridRow}
        showsVerticalScrollIndicator={false}
      />

      {/* 이미지 상세 보기 모달 */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <TouchableOpacity
          style={styles.modalContainer}
          activeOpacity={1}
          onPress={handleCloseModal}
        >
          <View style={styles.modalContent}>
            {selectedPhoto && (
              <Image
                source={{ uri: selectedPhoto.imageUrl }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            )}
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={handleCloseModal}
            >
              <Body style={styles.modalCloseButtonText} color={ColorSystem.mainWhite}>
                닫기
              </Body>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ColorSystem.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
  },
  headerCount: {
    fontSize: 16,
  },
  gridContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  gridItem: {
    width: GRID_ITEM_SIZE,
    height: GRID_ITEM_SIZE,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: ColorSystem.gray100,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalImage: {
    width: '100%',
    height: '80%',
  },
  modalCloseButton: {
    position: 'absolute',
    bottom: 40,
    backgroundColor: ColorSystem.primaryColor,
    paddingVertical: 12,
    paddingHorizontal: 48,
    borderRadius: 8,
  },
  modalCloseButtonText: {
    fontWeight: '600',
  },
});


