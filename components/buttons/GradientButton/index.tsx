import { LinearGradient } from 'expo-linear-gradient';
import React, { Component } from 'react';
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { colors, font, fontSize } from '../../../themes';
import { metrics } from '../../../utilities/dimensions';

type Props = {
  title: string;
  isLoading?: boolean;
  height?: number;
  width?: number | string;
  borderRadius?: number;
  textStyle?: any;
  onPress: () => void;
  disabled?: boolean;
  gradientColors?: [string, string];
  activeScale?: number;
};

class AnimatedGradientButton extends Component<Props> {
  static defaultProps = {
    title: '',
    isLoading: false,
    height: 56,
    width: '100%',
    borderRadius: metrics.buttonRadius16,
    disabled: false,
    gradientColors: ['#9333EA', '#2563EB'], // violet → blue
    activeScale: 0.95,
  };

  animatedValue: Animated.Value;

  constructor(props: Props) {
    super(props);
    this.animatedValue = new Animated.Value(1);
  }

  handlePressIn = () => {
    Animated.spring(this.animatedValue, {
      toValue: this.props.activeScale!,
      useNativeDriver: true,
      friction: 8,
      tension: 80,
    }).start();
  };

  handlePressOut = () => {
    Animated.spring(this.animatedValue, {
      toValue: 1,
      useNativeDriver: true,
      friction: 6,
      tension: 100,
    }).start();
  };

  render() {
    const {
      title,
      isLoading,
      height,
      width,
      borderRadius,
      textStyle,
      onPress,
      disabled,
      gradientColors,
    } = this.props;

    return (
      <TouchableWithoutFeedback
        disabled={isLoading || disabled}
        onPressIn={this.handlePressIn}
        onPressOut={this.handlePressOut}
        onPress={onPress}>
        <Animated.View
          style={[
            {
              transform: [{ scale: this.animatedValue }],
            },
          ]}>
          <LinearGradient
            colors={gradientColors!}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={[
              styles.gradient,
              {
                height,
                borderRadius,
                width,
              },
            ]}>
            {isLoading ? (
              <View style={styles.loader}>
                <ActivityIndicator size="small" color="#fff" />
              </View>
            ) : (
              <Text numberOfLines={1} style={[styles.title, textStyle]} adjustsFontSizeToFit>
                {title}
              </Text>
            )}
          </LinearGradient>
        </Animated.View>
      </TouchableWithoutFeedback>
    );
  }
}

export default AnimatedGradientButton;

const styles = StyleSheet.create({
  gradient: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: colors.white,
    fontSize: fontSize.medium,
    fontFamily: font.bold,
  },
  loader: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
