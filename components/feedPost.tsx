import { colors, font, fontSize, Images } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Props definition for clarity
interface RenderPostProps {
  item: any;
  likedPosts: Record<string, boolean>;
  handleLike: (id: string) => void;
  handleOpenComments: (item: any) => void;
}

export const RenderPost: React.FC<RenderPostProps> = ({
  item,
  likedPosts,
  handleLike,
  handleOpenComments,
}) => {
  const isLiked = likedPosts[item.id];

  return (
    <View style={styles.postContainer}>
      {/* --- Header --- */}
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <Image source={{ uri: item.user.avatar }} style={styles.avatar} />
          <View style={styles.userDetails}>
            <Text style={styles.username}>{item.user.name}</Text>
            <Text style={styles.timeStamp}>{item.user.time}</Text>
          </View>
        </View>
        <TouchableOpacity>
          <Image style={styles.moreIcon} source={Images.main.menu} />
        </TouchableOpacity>
      </View>

      {/* --- Post Image --- */}
      <Image source={{ uri: item.image }} style={styles.postImage} />

      {/* --- Actions --- */}
      <View style={styles.postActions}>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleLike(item.id)}>
            <Image
              source={isLiked ? Images.main.like : Images.main.unlike}
              style={styles.actionIcon}
            />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => handleOpenComments(item)}>
            <Image style={styles.actionIcon} source={Images.main.comment} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity>
          <Image source={Images.main.save} style={styles.save} />
        </TouchableOpacity>
      </View>

      {/* --- Post Info --- */}
      <View style={styles.postInfo}>
        <Text style={styles.likesCount}>{isLiked ? item.likes + 1 : item.likes} likes</Text>

        <View style={styles.captionContainer}>
          <Text style={styles.captionUsername}>{item.user.name}</Text>
          <Text style={styles.caption}> {item.caption}</Text>
        </View>

        <TouchableOpacity onPress={() => handleOpenComments(item)}>
          <Text style={styles.viewComments}>View all {item.comments} comments</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  postContainer: {
    marginTop: 20 * heightRatio,
    backgroundColor: colors.background,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20 * widthRatio,
    marginBottom: 12 * heightRatio,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40 * widthRatio,
    height: 40 * heightRatio,
    borderRadius: 20 * widthRatio,
    marginRight: 12 * widthRatio,
  },
  userDetails: {
    flex: 1,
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
    width: '100%',
    height: 324 * heightRatio,
    backgroundColor: colors.grey68 + '20',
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
    height: 22,
    width: 22,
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
    marginBottom: 4 * heightRatio,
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
  },
  viewComments: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
  },
});
