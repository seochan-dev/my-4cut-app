import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { ColorSystem } from '../constants/ColorSystem';

/**
 * H1 - 큰 제목 스타일
 */
interface H1Props extends TextProps {
  children: React.ReactNode;
  color?: string;
}

export const H1: React.FC<H1Props> = ({ 
  children, 
  style, 
  color = ColorSystem.textPrimary,
  ...props 
}) => {
  return (
    <Text 
      style={[styles.h1, { color }, style]} 
      {...props}
    >
      {children}
    </Text>
  );
};

/**
 * Sub1 - 부제목 스타일
 */
interface Sub1Props extends TextProps {
  children: React.ReactNode;
  color?: string;
}

export const Sub1: React.FC<Sub1Props> = ({ 
  children, 
  style, 
  color = ColorSystem.textPrimary,
  ...props 
}) => {
  return (
    <Text 
      style={[styles.sub1, { color }, style]} 
      {...props}
    >
      {children}
    </Text>
  );
};

/**
 * Body - 본문 스타일
 */
interface BodyProps extends TextProps {
  children: React.ReactNode;
  color?: string;
}

export const Body: React.FC<BodyProps> = ({ 
  children, 
  style, 
  color = ColorSystem.textPrimary,
  ...props 
}) => {
  return (
    <Text 
      style={[styles.body, { color }, style]} 
      {...props}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  h1: {
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  sub1: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    letterSpacing: -0.3,
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    letterSpacing: 0,
  },
});

// 기본 export
export default {
  H1,
  Sub1,
  Body,
};

