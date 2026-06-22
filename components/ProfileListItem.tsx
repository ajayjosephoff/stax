import { heightRatio, widthRatio } from '@/utilities/dimensions';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, font, fontSize, Images } from '../themes';
import AnimatedGradientButton from './buttons/GradientButton';
import { ThemedText } from './themed-text';

type Props = {
  avatarUrl: string;
  name: string;
  handle: string;
  followers: string;
  onFollow: () => void;
  onPress?: () => void;
  isFollowing?: boolean;
  hasRequestPending?: boolean;
};

export default function ProfileListItem({
  avatarUrl,
  name,
  handle,
  followers,
  onFollow,
  onPress,
  isFollowing = false,
  hasRequestPending = false,
}: Props) {
  const content = (
    <>
      <Image source={avatarUrl?{ uri: avatarUrl }: Images.main.profileAvatar} style={styles.avatar} />
      <View style={styles.info}>
        <ThemedText type="defaultSemiBold" style={styles.name}>
          {name}
        </ThemedText>
        <ThemedText style={styles.meta}>
          {handle} • {followers}
        </ThemedText>
      </View>

      <View style={styles.buttonWrap}>
        {hasRequestPending ? (
          <TouchableOpacity style={styles.requestedButton} onPress={onFollow}>
            <Text style={styles.requestedText}>Requested</Text>
          </TouchableOpacity>
        ) : isFollowing ? (
          <TouchableOpacity style={styles.followingButton} onPress={onFollow}>
            <Text style={styles.followingText}>Following</Text>
          </TouchableOpacity>
        ) : (
          <AnimatedGradientButton
            title="Follow"
            height={28 * heightRatio}
            width={68 * widthRatio}
            borderRadius={1234}
            textStyle={styles.followText}
            onPress={onFollow}
          />
        )}
      </View>
    </>
  );

  // If onPress is provided, make the whole row tappable
  if (onPress) {
    return (
      <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={styles.row}>{content}</View>;
}

const styles = StyleSheet.create({
  followText: {
    fontSize: fontSize.small,
    fontFamily: font.medium,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  info: { flex: 1 },
  name: { color: colors.lightGrayTitle },
  meta: { color: colors.textGrey, fontSize: fontSize.small, fontFamily: font.regular },
  buttonWrap: { marginLeft: 12 },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.grey68,
    height: 30 * heightRatio,
    width: 90 * widthRatio,
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  followingText: {
    color: colors.black,
    fontSize: fontSize.small,
    fontFamily: font.semiBold,
  },
  requestedButton: {
    //backgroundColor: colors.lightGrey,
    borderWidth: 1,
    borderColor: colors.grey68, // use your brand color or grey
    height: 30 * heightRatio,
    width: 90 * widthRatio,
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requestedText: {
    color: colors.black,
    fontSize: fontSize.small,
    fontFamily: font.semiBold,
  },
});
