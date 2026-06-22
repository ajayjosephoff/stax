import AnimatedGradientButton from '@/components/buttons/GradientButton';
import BackIconHeader from '@/components/header/BackIconHeader';
import { ProfileShimmer } from '@/components/shimmer/profileShimmer';
import { RootState } from '@/redux/store';
import { followUser, getProfile } from '@/services/edgeFunctions';
import { colors, font, fontSize } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');
const itemSize = (width - 40 * widthRatio) / 3;

const PublicProfileScreen = () => {
  const router = useRouter();
  const { userId, username } = useLocalSearchParams();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [postsLoading, setPostsLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [followLoading, setFollowLoading] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setPostsLoading(true);
      const params = userId ? { userId } : { username };
      const response = await getProfile(params);

      if (response.success) {
        setProfileData(response);
        setPostsLoading(false);
      } else {
        setError(response.error || 'Failed to load profile');
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [userId, username]);

  const handleFollowPress = async () => {
    if (followLoading || !profileData) return;

    const { profile, relationship } = profileData;
    let action: 'follow' | 'unfollow' | 'cancel_request';

    if (relationship?.isFollowing) {
      action = 'unfollow';
    } else if (relationship?.followRequestStatus === 'pending') {
      action = 'cancel_request';
    } else {
      action = 'follow';
    }

    try {
      setFollowLoading(true);
      const response = await followUser(profile.id, action);

      if (response.success) {
        await fetchProfile();
      } else {
        Alert.alert('Error', response.error || 'Failed to update follow status');
      }
    } catch (error) {
      console.error('Follow error:', error);
      Alert.alert('Error', 'Failed to update follow status');
    } finally {
      setFollowLoading(false);
    }
  };

  const renderPostItem = ({ item, index }) => {
    // Backend returns post_media for public profiles, media for own profile
    const mediaArray = item.post_media || item.media;
    const thumbnailUrl = mediaArray?.[0]?.media_url;

    return (
      <TouchableOpacity
        style={[styles.postItem, { marginRight: index % 3 === 2 ? 0 : 2 }]}
        activeOpacity={0.7}
        onPress={() => {
          console.log('Clicked post ID:', item.id);
          router.push({
            pathname: '/(zShared)/postDetail',
            params: { postID: item.id },
          });
        }}>
        {thumbnailUrl ? (
          <Image
            source={{ uri: thumbnailUrl }}
            style={styles.postImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />
        ) : (
          <View style={[styles.postImage, styles.placeholderImage]}>
            <Text style={styles.placeholderText}>No Image</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return <ProfileShimmer />;
  }

  if (error || !profileData) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>{error || 'Failed to load profile'}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setError(null);
            fetchProfile();
          }}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { profile, posts, relationship } = profileData;
  const isOwnProfile = relationship?.isOwnProfile;
  const canViewPosts = profile.is_public || relationship?.isFollowing || isOwnProfile;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
      <BackIconHeader title={profile.username} />
      <View style={styles.profileHeader}>
        <Image
          source={{ uri: profile.avatar_url || 'https://i.pravatar.cc/150?img=1' }}
          style={styles.profileImage}
        />

        <Text style={styles.fullName}>{profile.name || 'Anonymous User'}</Text>
        <Text style={styles.username}>@{profile.username || 'user'}</Text>

        {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{profile.post_count || 0}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => {
              if (canViewPosts) {
                router.push(`/(zShared)/followersScreen?userId=${profile.id}`);
              }
            }}>
            <Text style={styles.statNumber}>
              {profile.followers_count >= 1000
                ? `${(profile.followers_count / 1000).toFixed(1)}k`
                : profile.followers_count || 0}
            </Text>
            <Text style={styles.statLabel}>Followers</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => {
              if (canViewPosts) {
                router.push(`/(zShared)/followingScreen?userId=${profile.id}`);
              }
            }}>
            <Text style={styles.statNumber}>
              {profile.following_count >= 1000
                ? `${(profile.following_count / 1000).toFixed(1)}k`
                : profile.following_count || 0}
            </Text>
            <Text style={styles.statLabel}>Following</Text>
          </TouchableOpacity>
        </View>

        {!isOwnProfile && (
          <View style={styles.actionButtonsContainer}>
            {relationship?.isFollowing ? (
              <TouchableOpacity
                style={styles.followingButton}
                onPress={handleFollowPress}
                disabled={followLoading}>
                <Text style={styles.followingText}>
                  {followLoading ? 'Loading...' : 'Following'}
                </Text>
              </TouchableOpacity>
            ) : relationship?.followRequestStatus === 'pending' ? (
              <TouchableOpacity
                style={styles.requestedButton}
                onPress={handleFollowPress}
                disabled={followLoading}>
                <Text style={styles.requestedText}>
                  {followLoading ? 'Loading...' : 'Requested'}
                </Text>
              </TouchableOpacity>
            ) : (
              <AnimatedGradientButton
                title={followLoading ? 'Loading...' : 'Follow'}
                width={'100%'}
                onPress={handleFollowPress}
                disabled={followLoading}
              />
            )}
          </View>
        )}
      </View>

      <View style={styles.postsSection}>
        {postsLoading ? (
          <PostsGrid count={9} />
        ) : canViewPosts ? (
          posts && posts.length > 0 ? (
            <FlatList
              data={posts}
              renderItem={renderPostItem}
              keyExtractor={item => item.id}
              numColumns={3}
              scrollEnabled={false}
              contentContainerStyle={styles.postsGrid}
            />
          ) : (
            <View style={styles.emptyPostsContainer}>
              <Text style={styles.emptyPostsText}>No posts yet</Text>
            </View>
          )
        ) : (
          <View style={styles.lockedContainer}>
            <Text style={styles.lockedIcon}>🔒</Text>
            <Text style={styles.lockedText}>This account is private</Text>
            <Text style={styles.lockedSubtext}>Follow to see their posts</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default PublicProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30 * heightRatio,
    paddingHorizontal: 20 * widthRatio,
    backgroundColor: colors.background,
  },
  profileImage: {
    width: 96 * widthRatio,
    height: 96 * heightRatio,
    borderRadius: 50 * widthRatio,
  },
  fullName: {
    fontSize: fontSize.veryLarge,
    fontFamily: font.bold,
    color: colors.black,
    marginTop: 23 * heightRatio,
  },
  username: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.grey68,
    marginTop: 4 * heightRatio,
  },
  bio: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.black,
    textAlign: 'center',
    lineHeight: 23 * heightRatio,
    marginTop: 12 * heightRatio,
    paddingHorizontal: 20 * widthRatio,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 16.5 * heightRatio,
    paddingHorizontal: 40 * widthRatio,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: fontSize.veryLarge,
    fontFamily: font.bold,
    color: colors.black,
  },
  statLabel: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
    marginTop: 2,
  },
  actionButtonsContainer: {
    width: '100%',
    marginTop: 23.5 * heightRatio,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.grey68,
    height: 44 * heightRatio,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  followingText: {
    color: colors.black,
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
  },
  requestedButton: {
    backgroundColor: colors.lightGrey,
    borderWidth: 1,
    borderColor: colors.grey68,
    height: 44 * heightRatio,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  requestedText: {
    color: colors.grey68,
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
  },
  postsSection: {
    paddingHorizontal: 16 * widthRatio,
    marginTop: 48 * heightRatio,
  },
  postsGrid: {
    paddingBottom: 20 * heightRatio,
  },
  postItem: {
    width: itemSize,
    height: itemSize,
    marginBottom: 4,
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.grey68 + '20',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.grey68 + '30',
  },
  placeholderText: {
    fontSize: fontSize.small,
    color: colors.grey68,
    fontFamily: font.regular,
  },
  emptyPostsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60 * heightRatio,
  },
  emptyPostsText: {
    fontSize: fontSize.large,
    fontFamily: font.semiBold,
    color: colors.grey68,
  },
  lockedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60 * heightRatio,
  },
  lockedIcon: {
    fontSize: 48,
    marginBottom: 12 * heightRatio,
  },
  lockedText: {
    fontSize: fontSize.large,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  lockedSubtext: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.grey68,
    marginTop: 8 * heightRatio,
  },
  errorText: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.grey68,
    marginBottom: 20 * heightRatio,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: colors.primary || '#000',
    borderRadius: 8,
  },
  retryText: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: '#fff',
  },
});