import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceHolder } from 'expo-shimmer-placeholder';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const ShimmerPlaceholder = createShimmerPlaceHolder(LinearGradient);
const { width } = Dimensions.get('window');

interface NotificationShimmerProps {
  count?: number;
}

const NotificationShimmer: React.FC<NotificationShimmerProps> = ({ count = 5 }) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.itemContainer}>
          {/* Profile image shimmer */}
          <ShimmerPlaceholder
            shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
            style={styles.avatar}
          />

          {/* Text content shimmer */}
          <View style={styles.textContainer}>
            <ShimmerPlaceholder
              shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
              style={styles.nameLine}
            />
            <ShimmerPlaceholder
              shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
              style={styles.subLine}
            />
          </View>

          {/* Optional action button shimmer */}
          <ShimmerPlaceholder
            shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
            style={styles.actionButton}
          />
        </View>
      ))}
    </View>
  );
};

export default NotificationShimmer;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20 * widthRatio,
    paddingTop: 16 * heightRatio,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20 * heightRatio,
  },
  avatar: {
    width: 48 * heightRatio,
    height: 48 * heightRatio,
    borderRadius: 24 * heightRatio,
  },
  textContainer: {
    flex: 1,
    marginLeft: 12 * widthRatio,
  },
  nameLine: {
    width: width * 0.45,
    height: 12 * heightRatio,
    borderRadius: 6,
    marginBottom: 6,
  },
  subLine: {
    width: width * 0.3,
    height: 10 * heightRatio,
    borderRadius: 6,
  },
  actionButton: {
    width: 70 * widthRatio,
    height: 28 * heightRatio,
    borderRadius: 14,
  },
});
