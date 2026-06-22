import CommentsActionSheet, {
  CommentsActionSheetHandle,
} from '@/components/actionSheet/commentsActionSheet';
import PostActionSheet, { PostActionSheetHandle } from '@/components/actionSheet/postActionSheet';
import PostCard from '@/components/postCard';
import PostDetailShimmer from '@/components/shimmer/postDetailGrid';
import { ThemedText } from '@/components/themed-text';
import { RootState } from '@/redux/store';
import { blockUser, getFeed, getPostById, likePost } from '@/services/edgeFunctions';
import { colors, font, fontSize, Images } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

interface Post {
  id: string;
  caption: string;
  created_at: string;
  like_count: number;
  comment_count: number;
  user: {
    id: string;
    username: string;
    name: string;
    avatar_url: string;
  };
  media: {
    id: string;
    media_url: string;
    media_type: string;
  }[];
  is_liked: boolean;
}

const Home = () => {
  const router = useRouter();
  const profile = useSelector((state: RootState) => state.auth.profile);
  const user = useSelector((state: RootState) => state.auth.user);

  const commentsSheetRef = useRef<CommentsActionSheetHandle>(null);
  const sheetRef = useRef<PostActionSheetHandle>(null);

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [comments, setComments] = useState([]);

  // useEffect(() => {
  //   fetchFeed();
  // }, []);

  const { data, isLoading, error, refetch, isRefetching, status } = useQuery({
    queryKey: ['feed'],
    queryFn: async () => {
      const start = performance.now();

      const response = await getFeed({ limit: 20 });

      const end = performance.now();
      console.log(`⏱ Feed Fetch Time: ${(end - start).toFixed(2)}ms`);

      return response;
    },
    refetchOnWindowFocus: true,
    staleTime: 1000 * 60 * 5,
  });

  const posts = data?.posts ?? []; // <--- SOURCE OF TRUTH instea of useState()

  // const fetchFeed = async (isRefreshing = false) => {
  //   try {
  //     if (!isRefreshing) setLoading(true);
  //     const response = await getFeed({ limit: 20 });

  //     if (response.success) {
  //       setPosts(response.posts);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching feed:', error);
  //   } finally {
  //     setLoading(false);
  //     setRefreshing(false);
  //   }
  // };

  // const handleRefresh = () => {
  //   refetch();
  // };

  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: (post: Post) => likePost(post.id, post.is_liked ? 'unlike' : 'like'),

    onMutate: async (post: Post) => {
      await queryClient.cancelQueries(['feed']);

      const prevFeed = queryClient.getQueryData(['feed']);

      queryClient.setQueryData(['feed'], (old: any) => ({
        ...old,
        posts: old.posts.map((p: Post) =>
          p.id === post.id
            ? {
                ...p,
                is_liked: !p.is_liked,
                like_count: p.is_liked ? p.like_count - 1 : p.like_count + 1,
              }
            : p
        ),
      }));

      return { prevFeed };
    },

    onError: (_, __, context) => {
      queryClient.setQueryData(['feed'], context?.prevFeed);
    },

    onSettled: () => {
      queryClient.invalidateQueries(['feed']);
    },
  });

  const handleLike = (post: Post) => {
    likeMutation.mutate(post);
  };

  const EmptyFeedView = ({ onDiscover }: { onDiscover: () => void }) => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyText}>No posts yet</Text>
      <Text style={styles.emptySubtext}>Follow people to see their posts here</Text>
      <TouchableOpacity style={styles.discoverButton} onPress={onDiscover}>
        <Text style={styles.discoverButtonText}>Discover People</Text>
      </TouchableOpacity>
    </View>
  );

  const handleOpenComments = async (post: Post) => {
    setSelectedPost(post);

    try {
      const response = await getPostById(post.id);
      setComments(response?.post.comments ?? []);
    } catch {
      setComments([]);
    }

    commentsSheetRef.current?.show();
  };

  const handleProfilePress = (userId: string) => {
    if (userId === user?.id) router.push('/(main)/profile');
    else router.push(`/(zShared)/publicProfile?userId=${userId}`);
  };

  const handleOpenPostActions = (post: Post) => {
    setSelectedPost(post);
    sheetRef.current?.show();
  };

  const handleDeletePost = () => {
    if (!selectedPost) return;

    queryClient.setQueryData(['feed'], (old: any) => ({
      ...old,
      posts: old.posts.filter((p: Post) => p.id !== selectedPost.id),
    }));

    sheetRef.current?.hide?.();
  };

  const handleBlockUser = async () => {
    try {
      await blockUser(profile?.id, selectedPost?.user.id);

      queryClient.invalidateQueries(['feed']); // Refresh feed automatically
    } catch {}
    sheetRef.current?.hide?.();
  };

  if (isLoading) return <PostDetailShimmer />;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(main)/profile')}>
          <Image
            source={
              profile?.avatar_url
                ? { uri: `${profile.avatar_url}?v=${profile?.updated_at ?? Date.now()}` }
                : Images.main.profileAvatar
            }
            style={styles.profilepic}
            contentFit="cover"
            cachePolicy="disk"
          />
        </TouchableOpacity>
        <View style={styles.nameView}>
          <ThemedText type="title" style={styles.headerTitle}>
            Hey, {profile?.name ?? ''}
          </ThemedText>
          <Text style={styles.headerUsername}>@{profile?.username}</Text>
        </View>
      </View>

      {/* Feed */}
      <FlatList
        bounces={false}
        data={posts}
        renderItem={({ item }) => (
          <PostCard
            post={{
              id: item.id,
              caption: item.caption,
              like_count: item.like_count,
              comment_count: item.comment_count,
              created_at: item.created_at,
              profiles: {
                id: item.user.id,
                name: item.user.name || item.user.username,
                avatar_url: item.user.avatar_url,
              },
              media: item.media.map(m => ({
                post_id: item.id,
                media_url: m.media_url,
                media_type: m.media_type,
                sort_order: 0,
              })),
            }}
            isLiked={item.is_liked}
            onLike={() => handleLike(item)}
            onComment={() => handleOpenComments(item)}
            onMorePress={() => handleOpenPostActions(item)}
            onProfilePress={() => handleProfilePress(item.user.id)}
          />
        )}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feedContainer}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        ListEmptyComponent={<EmptyFeedView onDiscover={() => router.push('/(main)/discover')} />}
      />

      {/* Comments */}
      {selectedPost && (
        <CommentsActionSheet
          ref={commentsSheetRef}
          post={selectedPost}
          comments={comments}
          currentUser={{
            full_name: profile?.name,
            avatar_url: profile?.avatar_url,
          }}
        />
      )}

      {/* Post Action Sheet */}
      <PostActionSheet
        ref={sheetRef}
        isOwnPost={selectedPost?.user?.id === user?.id}
        onDeletePost={handleDeletePost}
        onBlockUser={handleBlockUser}
        onReport={() => console.log('Report pressed')}
      />
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 3 * widthRatio,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  headerTitle: {
    fontSize: fontSize.large,
    color: colors.black,
    fontFamily: font.bold,
  },
  headerUsername: {
    fontSize: fontSize.small,
    color: colors.grey68,
    fontFamily: font.regular,
  },
  feedContainer: {
    paddingBottom: 20 * heightRatio,
  },
  profilepic: {
    height: 40 * widthRatio,
    width: 40 * widthRatio,
    borderRadius: 20 * widthRatio,
  },
  nameView: {
    marginLeft: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: fontSize.large,
    fontFamily: font.semiBold,
    color: colors.black,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.grey68,
    textAlign: 'center',
    marginBottom: 24,
  },
  discoverButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: colors.purple,
    borderRadius: 8,
  },
  discoverButtonText: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.white,
  },
});
