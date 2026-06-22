import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceHolder } from 'expo-shimmer-placeholder';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

import { colors } from '@/themes';
import { PostsGrid } from './profileGrid';

const ShimmerPlaceholder = createShimmerPlaceHolder(LinearGradient);

const { width } = Dimensions.get('window');

export const ProfileShimmer: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Profile Image */}
      <ShimmerPlaceholder
        style={styles.profileImage}
        shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
      />

      {/* Name */}
      <ShimmerPlaceholder style={styles.name} shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']} />

      {/* Username */}
      <ShimmerPlaceholder
        style={styles.username}
        shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
      />

      {/* Bio */}
      <ShimmerPlaceholder
        style={styles.bioLine}
        shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
      />
      <ShimmerPlaceholder
        style={styles.bioLine}
        shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
      />

      {/* Stats */}
      <View style={styles.statsContainer}>
        <ShimmerPlaceholder
          style={styles.statItem}
          shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
        />
        <ShimmerPlaceholder
          style={styles.statItem}
          shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
        />
        <ShimmerPlaceholder
          style={styles.statItem}
          shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
        />
      </View>

      {/* Posts Grid */}
      <PostsGrid count={6} />
    </View>
  );
};

const itemSize = (width - 40 * widthRatio) / 3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16 * widthRatio,
    paddingTop: 30 * heightRatio,
  },
  profileImage: {
    width: 96 * widthRatio,
    height: 96 * heightRatio,
    borderRadius: 50 * widthRatio,
    alignSelf: 'center',
    marginBottom: 16 * heightRatio,
  },
  name: {
    width: 150 * widthRatio,
    height: 20 * heightRatio,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 8 * heightRatio,
  },
  username: {
    width: 100 * widthRatio,
    height: 16 * heightRatio,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 12 * heightRatio,
  },
  bioLine: {
    width: 220 * widthRatio,
    height: 14 * heightRatio,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 4 * heightRatio,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20 * heightRatio,
  },
  statItem: {
    width: 60 * widthRatio,
    height: 14 * heightRatio,
    borderRadius: 8,
  },
});
