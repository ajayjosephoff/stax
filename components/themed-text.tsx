import { colors } from '@/themes';
import { font, fontSize } from '@/themes/fonts';
import React from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';

export type ThemedTextProps = TextProps & {
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
  color?: string;
};

export function ThemedText({ style, type = 'default', color, ...rest }: ThemedTextProps) {
  return (
    <Text
      style={[
        color ? { color } : undefined, // 👈 use color if provided
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    fontSize: fontSize.medium,
    lineHeight: fontSize.large,
    fontFamily: font.regular,
  },
  defaultSemiBold: {
    fontSize: fontSize.medium,
    lineHeight: fontSize.large,
    fontFamily: font.semiBold,
  },
  title: {
    fontSize: fontSize.xLarge,
    lineHeight: fontSize.size36,
    fontFamily: font.bold,
  },
  subtitle: {
    fontSize: fontSize.large,
    lineHeight: fontSize.xLarge,
    fontFamily: font.medium,
  },
  link: {
    fontSize: fontSize.medium,
    lineHeight: fontSize.large,
    color: colors.link,
    fontFamily: font.semiBold,
  },
});
