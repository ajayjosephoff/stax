import { colors, font, fontSize, Images } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { getTimeAgo } from '@/utilities/helpers';
import { Image } from 'expo-image';
import React, { useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Profile {
  id: string;
  name: string;
  avatar_url: string;
}

interface Media {
  post_id: string;
  media_url: string;
  media_type: string;
  sort_order: number;
}

interface PostCardProps {
  post: {
    id: string;
    caption: string;
    like_count: number;
    comment_count: number;
    created_at: string;
    profiles: Profile;
    media: Media[];
  };
  onLike?: () => void;
  onComment?: () => void;
  onSave?: () => void;
  onMorePress?: () => void;
  onProfilePress?: () => void;
  isLiked?: boolean;
  showActions?: boolean;
  disableProfilePress?: boolean;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  onLike,
  onComment,
  onSave,
  onMorePress,
  onProfilePress,
  isLiked = false,
  showActions = true,
  disableProfilePress = false,
}) => {
  const [localIsLiked, setLocalIsLiked] = useState(isLiked);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleLike = () => {
    setLocalIsLiked(!localIsLiked);
    onLike?.();
  };

  return (
    <View style={styles.postContainer}>
      {/* Post Header */}
      <View style={styles.postHeader}>
        <TouchableOpacity
          style={styles.profileSection}
          disabled={disableProfilePress}
          onPress={onProfilePress}
          activeOpacity={0.7}>
          <Image
            source={post.profiles?.avatar_url ? { uri: post.profiles?.avatar_url } : null}
            style={styles.avatar}
            contentFit="cover"
            placeholder={Images.main.profileAvatar}
          />
          <View style={styles.userDetails}>
            <Text style={styles.username}>{post.profiles?.name || 'Anonymous'}</Text>
            <Text style={styles.timeStamp}>{getTimeAgo(post.created_at)}</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onMorePress}
          style={{ width: 10, justifyContent: 'center', alignItems: 'center' }}>
          <Image style={styles.moreIcon} source={Images.main.menu} />
        </TouchableOpacity>
      </View>

      {/* Post Image(s) */}
      {post.media && post.media.length > 0 && (
        <View>
          <Animated.FlatList
            bounces={false}
            data={post.media}
            keyExtractor={(item, index) => `${item.post_id}-${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
              useNativeDriver: false,
            })}
            renderItem={({ item }) => (
              <Image source={{ uri: item.media_url }} style={styles.postImage} contentFit="cover" />
            )}
          />

          {/* Pagination Dots */}
          {post.media.length > 1 && (
            <View style={styles.dotsContainer}>
              {post.media.map((_, index) => {
                const inputRange = [
                  (index - 1) * widthRatio * 390,
                  index * widthRatio * 390,
                  (index + 1) * widthRatio * 390,
                ];

                const scale = scrollX.interpolate({
                  inputRange,
                  outputRange: [0.8, 1.2, 0.8],
                  extrapolate: 'clamp',
                });

                const opacity = scrollX.interpolate({
                  inputRange,
                  outputRange: [0.3, 1, 0.3],
                  extrapolate: 'clamp',
                });

                return (
                  <Animated.View
                    key={index.toString()}
                    style={[styles.dot, { transform: [{ scale }], opacity }]}
                  />
                );
              })}
            </View>
          )}
        </View>
      )}

      {/* Post Actions */}
      {showActions && (
        <View style={styles.postActions}>
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
              <Image
                source={localIsLiked ? Images.main.like : Images.main.unlike}
                style={styles.actionIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={onComment}>
              <Image style={styles.actionIcon} source={Images.main.comment} />
            </TouchableOpacity>
          </View>
          {onSave && (
            <TouchableOpacity onPress={onSave}>
              <Image source={Images.main.save} style={styles.save} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Post Info */}
      <View style={styles.postInfo}>
        <Text style={styles.likesCount}>
          {localIsLiked ? post.like_count + 1 : post.like_count} likes
        </Text>

        {post.caption && (
          <View style={styles.captionContainer}>
            <Text style={styles.captionUsername}>{post.profiles?.name || 'Anonymous'}</Text>
            <Text style={styles.caption}> {post.caption}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default PostCard;

const styles = StyleSheet.create({
  postContainer: {
    backgroundColor: colors.background,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12 * widthRatio,
    paddingVertical: 12 * heightRatio,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    //backgroundColor: 'red',
  },
  avatar: {
    width: 40 * widthRatio,
    height: 40 * widthRatio,
    borderRadius: 1234,
    marginRight: 12 * widthRatio,
    backgroundColor: colors.grey68 + '20',
  },
  userDetails: {
    // flex: 1,
  },
  username: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  timeStamp: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
    marginTop: 2 * heightRatio,
  },
  moreIcon: {
    height: 14,
    width: 4,
  },
  postImage: {
    width: widthRatio * 390,
    height: 324 * heightRatio,
    backgroundColor: colors.grey68 + '20',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4 * heightRatio,
  },
  dot: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: colors.purple,
    marginHorizontal: 2,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20 * widthRatio,
    paddingTop: 12 * heightRatio,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    marginRight: 16 * widthRatio,
  },
  actionIcon: {
    height: 20,
    width: 22,
  },
  save: {
    height: 28,
    width: 15,
  },
  postInfo: {
    paddingHorizontal: 20 * widthRatio,
    paddingTop: 8 * heightRatio,
  },
  likesCount: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
    marginBottom: 4 * heightRatio,
  },
  captionContainer: {
    flexDirection: 'row',
    marginBottom: 8 * heightRatio,
  },
  captionUsername: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  caption: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.black,
    flex: 1,
  },
});
