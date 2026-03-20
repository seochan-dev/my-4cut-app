import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { Body } from '../../../components/Typography';
import { ColorSystem } from '../../../constants/ColorSystem';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_SIZE = (SCREEN_WIDTH - 48) / 2; // 2x2 그리드, 양쪽 패딩 24씩
const THUMBNAIL_SIZE = 80;

export default function BoothSelectScreen() {
  const navigation = useNavigation();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const [allPhotos, setAllPhotos] = useState<string[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<(string | null)[]>([null, null, null, null]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  // 헤더 숨김
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  // 파라미터에서 사진 URI 배열 가져오기
  useEffect(() => {
    if (params.photos) {
      try {
        const photos = JSON.parse(params.photos as string);
        if (Array.isArray(photos) && photos.length > 0) {
          setAllPhotos(photos);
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

  // 썸네일 클릭 핸들러
  const handleThumbnailPress = (photoUri: string, index: number) => {
    const isSelected = selectedIndices.includes(index);

    if (isSelected) {
      // 이미 선택된 경우 취소
      const selectedIndex = selectedIndices.indexOf(index);
      const newSelectedPhotos = [...selectedPhotos];
      const newSelectedIndices = [...selectedIndices];

      newSelectedPhotos[selectedIndex] = null;
      newSelectedIndices.splice(selectedIndex, 1);

      // 뒤의 사진들을 앞으로 이동
      for (let i = selectedIndex; i < newSelectedPhotos.length - 1; i++) {
        if (newSelectedPhotos[i + 1] !== null) {
          newSelectedPhotos[i] = newSelectedPhotos[i + 1];
          newSelectedPhotos[i + 1] = null;
        }
      }

      setSelectedPhotos(newSelectedPhotos);
      setSelectedIndices(newSelectedIndices);
    } else {
      // 선택되지 않은 경우 추가
      if (selectedIndices.length >= 4) {
        Alert.alert('알림', '최대 4장까지 선택할 수 있습니다.');
        return;
      }

      const emptyIndex = selectedPhotos.findIndex((photo) => photo === null);
      if (emptyIndex !== -1) {
        const newSelectedPhotos = [...selectedPhotos];
        const newSelectedIndices = [...selectedIndices];

        newSelectedPhotos[emptyIndex] = photoUri;
        newSelectedIndices.push(index);

        setSelectedPhotos(newSelectedPhotos);
        setSelectedIndices(newSelectedIndices);
      }
    }
  };

  // 선택 완료 버튼 핸들러
  const handleComplete = () => {
    const finalPhotos = selectedPhotos.filter((photo) => photo !== null) as string[];
    
    if (finalPhotos.length !== 4) {
      Alert.alert('알림', '4장의 사진을 모두 선택해주세요.');
      return;
    }

    router.push({
      pathname: '/boothResult',
      params: {
        photos: JSON.stringify(finalPhotos),
      },
    });
  };

  const isComplete = selectedPhotos.every((photo) => photo !== null);

  return (
    <View style={styles.container}>
      {/* 상단 2x2 그리드 */}
      <View style={styles.gridContainer}>
        <View style={styles.gridRow}>
          {[0, 1].map((index) => (
            <View key={index} style={styles.gridCell}>
              {selectedPhotos[index] ? (
                <Image
                  source={{ uri: selectedPhotos[index]! }}
                  style={styles.gridImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.emptyCell}>
                  <Body color={ColorSystem.textTertiary}>사진 선택</Body>
                </View>
              )}
            </View>
          ))}
        </View>
        <View style={styles.gridRow}>
          {[2, 3].map((index) => (
            <View key={index} style={styles.gridCell}>
              {selectedPhotos[index] ? (
                <Image
                  source={{ uri: selectedPhotos[index]! }}
                  style={styles.gridImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.emptyCell}>
                  <Body color={ColorSystem.textTertiary}>사진 선택</Body>
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      {/* 하단 썸네일 목록 */}
      <View style={styles.thumbnailContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbnailScrollContent}
        >
          {allPhotos.map((photoUri, index) => {
            const isSelected = selectedIndices.includes(index);
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.thumbnail,
                  isSelected && styles.thumbnailSelected,
                ]}
                onPress={() => handleThumbnailPress(photoUri, index)}
              >
                <Image
                  source={{ uri: photoUri }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />
                {isSelected && (
                  <View style={styles.selectedBadge}>
                    <Body style={styles.badgeText} color={ColorSystem.mainWhite}>
                      {selectedIndices.indexOf(index) + 1}
                    </Body>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 선택 완료 버튼 */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.completeButton,
            !isComplete && styles.completeButtonDisabled,
          ]}
          onPress={handleComplete}
          disabled={!isComplete}
        >
          <Body
            style={styles.completeButtonText}
            color={isComplete ? ColorSystem.mainWhite : ColorSystem.textTertiary}
          >
            선택 완료
          </Body>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ColorSystem.background,
  },
  gridContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  gridRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  gridCell: {
    width: GRID_SIZE,
    height: GRID_SIZE,
    marginHorizontal: 6,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: ColorSystem.gray100,
    borderWidth: 2,
    borderColor: ColorSystem.border,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  emptyCell: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ColorSystem.gray100,
  },
  thumbnailContainer: {
    height: 120,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: ColorSystem.border,
  },
  thumbnailScrollContent: {
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  thumbnail: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    marginRight: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: ColorSystem.border,
  },
  thumbnailSelected: {
    borderColor: ColorSystem.primaryColor,
    borderWidth: 3,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  selectedBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: ColorSystem.primaryColor,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: ColorSystem.border,
  },
  completeButton: {
    backgroundColor: ColorSystem.primaryColor,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeButtonDisabled: {
    backgroundColor: ColorSystem.gray200,
  },
  completeButtonText: {
    fontWeight: '600',
    fontSize: 16,
  },
});

