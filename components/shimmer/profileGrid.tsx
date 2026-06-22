import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceHolder } from 'expo-shimmer-placeholder';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const ShimmerPlaceholder = createShimmerPlaceHolder(LinearGradient);

const { width } = Dimensions.get('window');
const itemSize = (width - 40 * widthRatio) / 3;

interface PostsGridProps {
  count?: number; // Number of skeleton items to show
}

export const PostsGrid: React.FC<PostsGridProps> = ({ count = 9 }) => {
  return (
    <View style={styles.postsGrid}>
      {Array.from({ length: count }).map((_, index) => (
        <ShimmerPlaceholder
          key={index}
          style={[styles.postItem, { marginRight: index % 3 === 2 ? 0 : 3 }]}
          shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
          shimmerStyle={styles.shimmer}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  postsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingBottom: 20 * heightRatio,
  },
  postItem: {
    width: itemSize,
    height: itemSize,
    marginBottom: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  shimmer: {
    borderRadius: 12,
  },
});
