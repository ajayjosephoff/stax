import { colors, font, fontSize } from '@/themes';
import { metrics } from '@/utilities/dimensions';
import SvgImage from '@/utilities/svgIcons';
import React, { Component } from 'react';
import {
    ActivityIndicator,
    Animated,
    StyleSheet,
    Text,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

type Props = {
  title: string;
  btnColor: string;
  btnType: string;
  isLoading?: boolean;
  height?: number;
  textStyle: any;
  onPress: Function;
  borderColor: any;
  opacity: any;
  disabled: boolean;
  borderRadius?: number;
  iconLeft?: string;
  iconRight?: string;
  theme?: 'light' | 'dark' | 'orange';
  width?: number | string;
};

class AnimatedButton extends Component<Props, {}> {
  static defaultProps = {
    title: '',
    btnColor: colors.primary,
    opacity: 1,
    btnType: 'primary',
    height: 56,
    borderRadius: metrics.buttonRadius16,
    isLoading: false,
    textStyle: {},
    borderColor: colors.inputBorder,
    disabled: false,
    theme: 'dark',
    width: '100%', // default full width
  };

  animatedValue: Animated.Value;

  constructor(props: Props) {
    super(props);
    this.animatedValue = new Animated.Value(1);
  }

  handlePressIn = () => {
    Animated.spring(this.animatedValue, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  handlePressOut = () => {
    Animated.spring(this.animatedValue, {
      toValue: 1,
      friction: 3,
      tension: 20,
      useNativeDriver: true,
    }).start();
  };

  render() {
    let {
      btnType,
      isLoading,
      height,
      btnColor,
      iconLeft,
      iconRight,
      disabled,
      borderColor,
      borderRadius,
      width,
    } = this.props;

    return (
      <TouchableWithoutFeedback
        disabled={isLoading || disabled}
        onPressIn={this.handlePressIn}
        onPressOut={this.handlePressOut}
        onPress={this.props.onPress}>
        <Animated.View
          style={[
            btnType === 'primary' ? styles.btnPrimary : styles.btnSecondary,
            {
              transform: [{ scale: this.animatedValue }],
              height,
              backgroundColor: btnColor,
              flexDirection: 'row',
              justifyContent: 'center',
              borderColor: btnType === 'primary' ? borderColor : colors.black,
              borderRadius: borderRadius ?? metrics.buttonRadius16,
            },
          ]}>
          {iconLeft ? this.renderIcon(iconLeft, 'left') : null}

          {isLoading ? this.renderLoader() : this.renderButton()}

          {iconRight ? this.renderIcon(iconRight, 'right') : null}
        </Animated.View>
      </TouchableWithoutFeedback>
    );
  }

  renderButton = () => {
    let { title, btnType, textStyle, theme } = this.props;
    return (
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={
          btnType === 'primary'
            ? [
                styles.btnTitlePrimary,
                textStyle,
                {
                  color:
                    theme === 'light'
                      ? colors.black
                      : theme === 'orange'
                      ? colors.orange
                      : colors.white,
                },
                textStyle,
              ]
            : [styles.btnTitleSecondary, textStyle]
        }>
        {title}
      </Text>
    );
  };

  renderLoader = () => {
    return (
      <View style={styles.activityContainer}>
        <ActivityIndicator
          size="small"
          color={this.props.theme === 'light' ? colors.black : colors.white}
        />
      </View>
    );
  };

  renderIcon = (icon: string, position: 'left' | 'right') => {
    return (
      <View style={position === 'left' ? styles.iconLeftContainer : styles.iconRightContainer}>
        <SvgImage icon={icon} width={16} height={16} />
      </View>
    );
  };
}

export default AnimatedButton;

const styles = StyleSheet.create({
  btnPrimary: {
    borderRadius: metrics.buttonRadius16,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    borderWidth: 1.5,
    opacity: 1,
  },
  btnSecondary: {
    borderRadius: metrics.buttonRadius16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderColor: colors.black,
    flexDirection: 'row',
    borderWidth: 1.5,
  },
  btnTitlePrimary: {
    color: colors.lightGrayTitle,
    fontSize: fontSize.medium,
    fontFamily: font.semiBold,
    opacity: 1,
  },
  btnTitleSecondary: {
    color: colors.black,
    fontSize: fontSize.medium,
    fontFamily: font.semiBold,
  },
  activityContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconLeftContainer: {
    marginRight: 12,
  },
  iconRightContainer: {
    marginLeft: 12,
  },
});
