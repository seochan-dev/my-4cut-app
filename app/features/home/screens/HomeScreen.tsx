import React, { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, useNavigation } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { H1, Body } from '../../../components/Typography';
import { ColorSystem } from '../../../constants/ColorSystem';

export default function HomeScreen() {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* 카메라 아이콘 */}
        <View style={styles.iconContainer}>
          <Ionicons 
            name="camera" 
            size={80} 
            color={ColorSystem.primaryColor} 
          />
        </View>

        {/* 로고 글자 */}
        <H1 style={styles.logo}>나만의 네컷</H1>

        {/* 촬영하기 버튼 */}
        <Link href="/onboarding" asChild>
          <TouchableOpacity style={styles.button}>
            <Body style={styles.buttonText} color={ColorSystem.mainWhite}>
              촬영하기
            </Body>
          </TouchableOpacity>
        </Link>

        {/* 나만의 갤러리 버튼 */}
        <Link href="/gallery" asChild>
          <TouchableOpacity style={[styles.button, styles.galleryButton]}>
            <Body style={styles.buttonText} color={ColorSystem.textPrimary}>
              나만의 갤러리
            </Body>
          </TouchableOpacity>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: ColorSystem.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    paddingHorizontal: 24,
  },
  iconContainer: {
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    marginBottom: 48,
    textAlign: 'center',
  },
  button: {
    backgroundColor: ColorSystem.primaryColor,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 8,
    minWidth: 200,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  galleryButton: {
    backgroundColor: ColorSystem.gray200,
  },
  buttonText: {
    fontWeight: '600',
  },
});

