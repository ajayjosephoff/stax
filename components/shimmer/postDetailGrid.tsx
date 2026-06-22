import { colors } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { LinearGradient } from 'expo-linear-gradient';
import { createShimmerPlaceHolder } from 'expo-shimmer-placeholder';
import React from 'react';
import { StyleSheet, View } from 'react-native';

const ShimmerPlaceholder = createShimmerPlaceHolder(LinearGradient);

const PostDetailShimmer = () => {
  return (
    <View style={styles.container}>
      {/* Post Header Shimmer */}
      <View style={styles.postHeader}>
        <ShimmerPlaceholder
          shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
          style={styles.avatar}
        />
        <View style={styles.headerTextContainer}>
          <ShimmerPlaceholder
            shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
            style={styles.username}
          />
          <ShimmerPlaceholder
            shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
            style={styles.timestamp}
          />
        </View>
      </View>

      {/* Post Image Shimmer */}
      <ShimmerPlaceholder
        shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
        style={styles.postImage}
      />

      {/* Post Caption */}
      <ShimmerPlaceholder
        shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
        style={styles.captionLine}
      />
      <ShimmerPlaceholder
        shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
        style={[styles.captionLine, { width: '60%' }]}
      />

      {/* Comments Section Header */}
      <View style={styles.commentsHeader}>
        <ShimmerPlaceholder
          shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
          style={styles.commentHeaderLine}
        />
      </View>

      {/* Comments Shimmer */}
      {[1, 2, 3].map(i => (
        <View key={i} style={styles.commentRow}>
          <ShimmerPlaceholder
            shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
            style={styles.commentAvatar}
          />
          <View style={styles.commentContent}>
            <ShimmerPlaceholder
              shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
              style={styles.commentName}
            />
            <ShimmerPlaceholder
              shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
              style={styles.commentTextLine}
            />
            <ShimmerPlaceholder
              shimmerColors={['#F3F4F6', '#E5E7EB', '#F3F4F6']}
              style={[styles.commentTextLine, { width: '70%' }]}
            />
          </View>
        </View>
      ))}
    </View>
  );
};

export default PostDetailShimmer;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20 * widthRatio,
    paddingTop: 16 * heightRatio,
    backgroundColor: colors.background,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12 * heightRatio,
  },
  avatar: {
    width: 40 * widthRatio,
    height: 40 * heightRatio,
    borderRadius: 20 * widthRatio,
  },
  headerTextContainer: {
    marginLeft: 12 * widthRatio,
  },
  username: {
    width: 120 * widthRatio,
    height: 14 * heightRatio,
    borderRadius: 4,
    marginBottom: 6 * heightRatio,
  },
  timestamp: {
    width: 60 * widthRatio,
    height: 10 * heightRatio,
    borderRadius: 4,
  },
  postImage: {
    width: '100%',
    height: 280 * heightRatio,
    borderRadius: 12,
    marginBottom: 16 * heightRatio,
  },
  captionLine: {
    width: '80%',
    height: 12 * heightRatio,
    borderRadius: 4,
    marginBottom: 8 * heightRatio,
  },
  commentsHeader: {
    marginTop: 24 * heightRatio,
    marginBottom: 12 * heightRatio,
  },
  commentHeaderLine: {
    width: 150 * widthRatio,
    height: 14 * heightRatio,
    borderRadius: 4,
  },
  commentRow: {
    flexDirection: 'row',
    marginBottom: 20 * heightRatio,
  },
  commentAvatar: {
    width: 32 * widthRatio,
    height: 32 * heightRatio,
    borderRadius: 16 * widthRatio,
    marginRight: 12 * widthRatio,
  },
  commentContent: {
    flex: 1,
  },
  commentName: {
    width: 100 * widthRatio,
    height: 10 * heightRatio,
    borderRadius: 4,
    marginBottom: 6 * heightRatio,
  },
  commentTextLine: {
    width: '90%',
    height: 10 * heightRatio,
    borderRadius: 4,
    marginBottom: 6 * heightRatio,
  },
});
