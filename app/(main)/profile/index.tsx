import AnimatedGradientButton from '@/components/buttons/GradientButton';
import { PostsGrid } from '@/components/shimmer/profileGrid';

import { RootState } from '@/redux/store';
import { getMyPosts } from '@/services/edgeFunctions';
import { colors, font, fontSize, Images } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import {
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

const Profile = () => {
  const profile = useSelector((state: RootState) => state.auth.profile);
  const router = useRouter();
  //const [isLoadingPosts, setIsLoadingPosts] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['myPost'],
    queryFn: () => getMyPosts(profile?.id),
    enabled: !!profile?.id,
    refetchOnWindowFocus: false,
  });

  const posts = data?.posts ?? [];

  // Simulate initial posts loading
  // useFocusEffect(
  //   useCallback(() => {
  //     let isMounted = true;

  //     const fetchPosts = async () => {
  //       try {
  //         setIsLoadingPosts(true);
  //         const data = await getMyPosts(profile?.id);
  //         if (!isMounted) return;

  //         if (data?.posts) setPosts(data.posts);
  //         else console.warn('No posts found');
  //       } catch (error: any) {
  //         console.error('Failed to load posts:', error);
  //         Alert.alert('Error', 'Unable to load your posts. Please try again later.');
  //       } finally {
  //         if (isMounted) setIsLoadingPosts(false);
  //       }
  //     };

  //     fetchPosts();

  //     return () => {
  //       isMounted = false;
  //     };
  //   }, [profile?.id])
  // );

  const handleSettings = () => {
    router.navigate('/(zShared)/settings');
  };

  const renderPostItem = ({ item, index }) => {
    const thumbnailUrl = item.media?.[0]?.media_url || 'https://via.placeholder.com/400';
    const columnIndex = index % 3;

    return (
      <TouchableOpacity
        style={[
          styles.postItem,
          {
            marginRight: columnIndex === 2 ? 0 : 2,
            marginLeft: columnIndex === 0 ? 0 : 2,
          },
        ]}
        onPress={() => {
          console.log(item.id);
          router.push({
            pathname: '/(zShared)/postDetail',
            params: { postID: item.id },
          });
        }}>
        <Image source={{ uri: thumbnailUrl }} style={styles.postImage} contentFit="cover" />
      </TouchableOpacity>
    );
  };

  // if (!profile) {
  //   return (
  //     <View style={[styles.container, styles.centerContent]}>
  //       <Text style={styles.errorText}>Profile not found</Text>
  //       <TouchableOpacity
  //         style={styles.retryButton}
  //         onPress={() => {
  //           router.replace('/(onboarding)');
  //         }}>
  //         <Text style={styles.retryText}>Complete Profile</Text>
  //       </TouchableOpacity>
  //     </View>
  //   );
  // }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <Image
          source={
            profile?.avatar_url
              ? { uri: `${profile.avatar_url}?v=${profile?.updated_at ?? Date.now()}` }
              : Images.main.profileAvatar
          }
          style={styles.profileImage}
          contentFit="cover"
          cachePolicy="disk"
          placeholder={Images.main.profileAvatar}
        />

        <Text style={styles.fullName}>{profile.name || 'Anonymous User'}</Text>

        <Text style={styles.username}>@{profile.username || 'user'}</Text>

        {profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{profile.post_count || 0}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => {
              router.push('/(zShared)/followersScreen');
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
              router.push('/(zShared)/followersScreen');
            }}>
            <Text style={styles.statNumber}>
              {profile.following_count >= 1000
                ? `${(profile.following_count / 1000).toFixed(1)}k`
                : profile.following_count || 0}
            </Text>
            <Text style={styles.statLabel}>Following</Text>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <AnimatedGradientButton
            title="Edit Profile"
            width={162 * widthRatio}
            height={40}
            borderRadius={12}
            textStyle={styles.editText}
            onPress={() => {
              router.push('/(zShared)/editProfile');
            }}
          />

          <TouchableOpacity style={styles.settingsButton} onPress={handleSettings}>
            <Text style={styles.settingsText}>Settings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Posts Grid */}
      <View style={styles.postsSection}>
        {isLoading ? (
          <PostsGrid count={9} />
        ) : data.posts && data.posts.length > 0 ? (
          <FlatList
            data={data.posts}
            renderItem={renderPostItem}
            keyExtractor={item => item.id}
            numColumns={3}
            scrollEnabled={false}
            contentContainerStyle={styles.postsGrid}
          />
        ) : (
          <View style={styles.emptyPostsContainer}>
            <Text style={styles.emptyPostsText}>No posts yet</Text>
            <Text style={styles.emptyPostsSubtext}>Start sharing your moments!</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default Profile;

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
    height: 96 * widthRatio,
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
    //backgroundColor:'red',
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
    flexDirection: 'row',
    gap: 12 * widthRatio,
    width: '100%',
    marginTop: 23.5 * heightRatio,
  },
  settingsButton: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'transparent',
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.grey68,
    alignItems: 'center',
  },
  settingsText: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  editText: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.white,
  },
  postsSection: {
    paddingHorizontal: 16,
    //justifyContent: 'center',
    //alignItems: 'center',
    // marginTop: 48 * heightRatio,
  },
  postsGrid: {
    paddingBottom: 20 * heightRatio,
  },
  postItem: {
    width: itemSize,
    height: itemSize,
    marginBottom: 4,
    //borderRadius: 8,
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: '100%',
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
  emptyPostsSubtext: {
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
