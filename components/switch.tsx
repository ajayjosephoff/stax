import { colors } from '@/themes';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

// --- Configuration ---
const SWITCH_WIDTH = 44;
const SWITCH_HEIGHT = 24;
const THUMB_SIZE = 20;
// The padding between the thumb and the edge of the track
const PADDING = (SWITCH_HEIGHT - THUMB_SIZE) / 2;
// The distance the thumb travels
const THUMB_TRAVEL_DISTANCE = SWITCH_WIDTH - THUMB_SIZE - PADDING * 2;

// --- Colors ---
const ACTIVE_COLOR = colors.secondary;
const INACTIVE_COLOR = '#E5E7EB'; // A light gray for the "off" state
const THUMB_COLOR = colors.white;

const CustomSwitch = ({ value, onValueChange }) => {
  // This animated value will be 0 for "off" and 1 for "on"
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  // Animate the value change
  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 250, // A standard duration for such animations
      useNativeDriver: true, // Use the native thread for smoother animations
    }).start();
  }, [value, animatedValue]);

  // Interpolate the thumb's horizontal position
  const thumbTranslateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, THUMB_TRAVEL_DISTANCE],
  });

  // Interpolate the track's background color
  const trackBackgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [INACTIVE_COLOR, ACTIVE_COLOR],
  });

  // Style objects that will be animated
  const animatedTrackStyle = {
    backgroundColor: trackBackgroundColor,
  };
  const animatedThumbStyle = {
    transform: [{ translateX: thumbTranslateX }],
  };

  return (
    <Pressable onPress={() => onValueChange(!value)}>
      <Animated.View style={[styles.track, animatedTrackStyle]}>
        <Animated.View style={[styles.thumb, animatedThumbStyle]} />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  track: {
    width: SWITCH_WIDTH,
    height: SWITCH_HEIGHT,
    borderRadius: SWITCH_HEIGHT / 2, // Creates the pill shape
    justifyContent: 'center',
    padding: PADDING,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2, // Creates the circle
    backgroundColor: THUMB_COLOR,
    // --- Shadow for a subtle 3D effect ---
    // iOS
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
    // Android
    elevation: 4,
  },
});

export default CustomSwitch;
