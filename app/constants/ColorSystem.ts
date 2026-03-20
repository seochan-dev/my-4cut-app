/**
 * 앱 전체에서 사용하는 모노톤 색상 시스템
 */
export const ColorSystem = {
  // 기본 색상
  mainBlack: '#000000',
  mainWhite: '#FFFFFF',

  // Primary 색상 (모노톤의 주요 색상)
  primaryColor: '#1A1A1A',
  primaryLight: '#333333',
  primaryDark: '#0D0D0D',

  // 회색 스케일
  gray50: '#FAFAFA',
  gray100: '#F5F5F5',
  gray200: '#EEEEEE',
  gray300: '#E0E0E0',
  gray400: '#BDBDBD',
  gray500: '#9E9E9E',
  gray600: '#757575',
  gray700: '#616161',
  gray800: '#424242',
  gray900: '#212121',

  // 배경 색상
  background: '#FFFFFF',
  backgroundSecondary: '#FAFAFA',
  backgroundDark: '#1A1A1A',

  // 텍스트 색상
  textPrimary: '#000000',
  textSecondary: '#616161',
  textTertiary: '#9E9E9E',
  textInverse: '#FFFFFF',

  // 테두리 색상
  border: '#E0E0E0',
  borderLight: '#F5F5F5',
  borderDark: '#424242',

  // 상태 색상 (모노톤에서도 구분이 가능하도록)
  success: '#4A4A4A',
  error: '#1A1A1A',
  warning: '#757575',
  info: '#616161',
} as const;

// 타입 정의
export type ColorSystemType = typeof ColorSystem;
export type ColorKey = keyof ColorSystemType;

export default ColorSystem;


