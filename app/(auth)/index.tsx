import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { Images, colors, font } from '@/themes';
import { widthRatio } from '@/utilities/dimensions';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

const pages = [
  {
    title: 'Create & Share Your Moments',
    subtitle: 'Upload photos and videos to share your experiences with friends',
    image: Images.onboarding.Img1,
  },
  {
    title: 'Connect With Friends',
    subtitle: 'Follow and interact with people who inspire you',
    image: Images.onboarding.Img2,
  },
  {
    title: 'Stay Updated',
    subtitle: 'Get real-time notifications and never miss a moment',
    image: Images.onboarding.Img3,
  },
];

const Onboarding = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList<any>>(null);

  const handleNext = () => {
    if (currentIndex < pages.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.replace('/(auth)/signIn');
    }
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const renderItem = ({ item }: { item: (typeof pages)[0] }) => (
    <View style={[styles.page, { width }]}>
      {/* Image + Floating Button */}
      <View style={styles.imageWrapper}>
        <Image source={item.image} style={styles.image} />
      </View>

      {/* Title + Subtitle */}
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Skip */}
      {currentIndex !== pages.length - 1 ? (
        <TouchableOpacity
          style={styles.skipButton}
          onPress={() => flatListRef.current?.scrollToIndex({ index: 2 })}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.skipButton} />
      )}

      {/* FlatList */}
      <FlatList
        ref={flatListRef}
        data={pages}
        renderItem={renderItem}
        keyExtractor={(_, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
      />

      {/* Pagination */}
      <View style={styles.pagination}>
        {pages.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, currentIndex === i ? styles.activeDot : styles.inactiveDot]}
          />
        ))}
      </View>
      {/* Button */}
      <View style={styles.buttonWrapper}>
        <AnimatedGradientButton
          title={currentIndex === pages.length - 1 ? 'Get Started' : 'Next'}
          onPress={handleNext}
        />
      </View>
    </View>
  );
};

export default Onboarding;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  skipButton: {
    alignSelf: 'flex-end',
    justifyContent: 'center',
    marginTop: 16,
    paddingRight: 16,
    height: 20,
  },
  skipText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  page: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  imageWrapper: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: 192 * widthRatio,
    height: 192 * widthRatio,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 30,
    fontFamily: font.bold,
    color: colors.black,
    textAlign: 'center',
    marginBottom: 14,
    lineHeight: 30,
  },
  subtitle: {
    fontSize: 18,
    fontFamily: font.regular,
    color: colors.grey68,
    textAlign: 'center',
    lineHeight: 18,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 16,
    backgroundColor: '#9333EA',
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#D1D5DB',
  },
  buttonWrapper: {
    width: '100%',
    paddingHorizontal: 20,
    marginBottom: 40,
  },
});
