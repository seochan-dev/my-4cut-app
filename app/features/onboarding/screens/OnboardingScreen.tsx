import React, { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, useNavigation } from 'expo-router';
import { H1, Sub1, Body } from '../../../components/Typography';
import { ColorSystem } from '../../../constants/ColorSystem';

export default function OnboardingScreen() {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* 중앙 안내 문구 */}
      <View style={styles.content}>
        <H1 style={styles.title}>네컷 사진 촬영 안내</H1>
        <Sub1 style={styles.subtitle} color={ColorSystem.textSecondary}>
          카메라를 통해 4장의 사진을 순서대로 촬영해주세요
        </Sub1>
        <Body style={styles.description} color={ColorSystem.textTertiary}>
          각 사진은 자동으로 저장되며, 촬영이 완료되면 네컷 사진을 확인할 수 있습니다.
        </Body>
      </View>

      {/* 하단 촬영 시작 버튼 */}
      <View style={styles.buttonContainer}>
        <Link href="/cameraBooth" asChild>
          <TouchableOpacity style={styles.button}>
            <Body style={styles.buttonText} color={ColorSystem.mainWhite}>
              촬영 시작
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
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    marginBottom: 24,
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    lineHeight: 24,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 24,
  },
  button: {
    backgroundColor: ColorSystem.primaryColor,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontWeight: '600',
  },
});


