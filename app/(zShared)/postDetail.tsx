import PostActionSheet, { PostActionSheetHandle } from '@/components/actionSheet/postActionSheet';
import BackIconHeader from '@/components/header/BackIconHeader';
import PostCard from '@/components/postCard';
import PostDetailShimmer from '@/components/shimmer/postDetailGrid';
import { updateProfileField } from '@/redux/reducers/authenticationReducer';
import { RootState } from '@/redux/store';

import { deletePost, getPostById } from '@/services/edgeFunctions';
import { colors, font, fontSize } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { getTimeAgo } from '@/utilities/helpers';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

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

interface Reply {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  parent_id: string;
  reply_count: number;
  profiles: Profile;
  replies?: Reply[];
}

interface Comment extends Reply {}

interface Post {
  id: string;
  caption: string;
  like_count: number;
  comment_count: number;
  created_at: string;
  is_deleted: boolean;
  deleted_by_admin: boolean;
  user_id: string;
  profiles: Profile;
  media: Media[];
  comments: Comment[];
}

const PostDetail = () => {
  const { postID } = useLocalSearchParams<{ postID: string }>();
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const sheetRef = useRef<PostActionSheetHandle>(null);
  const [isDeleted, setIsDeleted] = useState(true);
  const profile = useSelector((state: RootState) => state.auth.profile);
  const queryClient = useQueryClient();

  const dispatch = useDispatch();

  const deletePostMutation = useMutation({
    mutationFn: (id: string) => deletePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['myPosts']);
      queryClient.invalidateQueries(['feed']); // optional if posts appear in home feed too
    },
  });

  useEffect(() => {
    const fetchPost = async () => {
      if (!postID) {
        setError('Invalid post ID');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await getPostById(postID);

        if (response?.post) {
          setPost(response.post);
        } else {
          setError('Post not found');
        }
      } catch (err: any) {
        console.error('Error fetching post:', err);
        setError(err?.response?.data?.error || 'Failed to load post. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postID]);

  const handleDeletePost = async () => {
    if (!post) return;

    try {
      Alert.alert(
        'Delete Post',
        'Are you sure you want to delete this post? This action cannot be undone.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                setIsDeleted(true);
                await deletePostMutation.mutateAsync(post.id);
                Alert.alert('Success', 'Post deleted successfully');
                dispatch(
                  updateProfileField({
                    post_count: Math.max(0, (profile?.post_count || 0) - 1),
                  })
                );
                router.back();
              } catch (error: any) {
                console.error('Failed to delete post:', error);
                Alert.alert(
                  'Error',
                  error?.response?.data?.error || 'Failed to delete post. Please try again.'
                );
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in handleDeletePost:', error);
    }
  };

  const handleBlockUser = async () => {
    if (!post) return;

    try {
      Alert.alert(
        'Block User',
        `Are you sure you want to block ${post.profiles?.name || 'this user'}?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Block',
            style: 'destructive',
            onPress: async () => {
              try {
                // await blockUser(post.user_id);
                console.log('Blocking user:', post.user_id);
                Alert.alert('Success', 'User blocked successfully');
                router.back();
              } catch (error: any) {
                console.error('Failed to block user:', error);
                Alert.alert('Error', 'Failed to block user. Please try again.');
              }
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error in handleBlockUser:', error);
    }
  };

  const handleReport = async () => {
    if (!post) return;

    try {
      console.log('Report post:', post.id);
      Alert.alert('Report', 'Report functionality coming soon');
    } catch (error) {
      console.error('Error in handleReport:', error);
    }
  };

  const renderComment = (comment: Comment, isReply = false) => (
    <View key={comment.id} style={[styles.commentItem, isReply && styles.replyItem]}>
      <Image
        source={{ uri: comment.profiles?.avatar_url || 'https://i.pravatar.cc/40' }}
        style={styles.commentAvatar}
        contentFit="cover"
      />
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUsername}>{comment.profiles?.name || 'Anonymous'}</Text>
          <Text style={styles.commentTime}>{getTimeAgo(comment.created_at)}</Text>
        </View>
        <Text style={styles.commentText}>{comment.content}</Text>

        {/* Nested Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <View style={styles.repliesContainer}>
            {comment.replies.map(reply => renderComment(reply, true))}
          </View>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <BackIconHeader title="Post" />
        <PostDetailShimmer />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.container}>
        <BackIconHeader title="Post" disableBack={isDeleted} />
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error ?? 'Post not found'}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BackIconHeader title="Post" />

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Post Card Component */}
        <PostCard
          post={post}
          onLike={() => console.log('Like pressed')}
          onComment={() => console.log('Comment pressed')}
          onMorePress={() => sheetRef.current?.show()}
          disableProfilePress={true}
        />

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          {post.comments && post.comments.length > 0 ? (
            <>
              <Text style={styles.commentsHeader}>All {post.comment_count} comments</Text>
              {post.comments.map(comment => renderComment(comment))}
            </>
          ) : (
            <View style={styles.emptyComments}>
              <Text style={styles.emptyCommentsText}>No comments yet</Text>
              <Text style={styles.emptyCommentsSubtext}>Be the first to comment!</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Fixed: Moved outside ScrollView and passed all props correctly */}
      <PostActionSheet
        ref={sheetRef}
        isOwnPost={true}
        onDeletePost={handleDeletePost}
        onBlockUser={handleBlockUser}
        onReport={handleReport}
      />
    </View>
  );
};

export default PostDetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontFamily: font.medium,
    fontSize: fontSize.medium,
    color: colors.grey68,
    textAlign: 'center',
  },
  commentsSection: {
    paddingHorizontal: 20 * widthRatio,
    paddingTop: 12 * heightRatio,
    paddingBottom: 24 * heightRatio,
  },
  commentsHeader: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
    marginBottom: 12 * heightRatio,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 16 * heightRatio,
  },
  replyItem: {
    marginLeft: 40 * widthRatio,
    marginTop: 12 * heightRatio,
  },
  commentAvatar: {
    width: 32 * widthRatio,
    height: 32 * heightRatio,
    borderRadius: 16 * widthRatio,
    marginRight: 12 * widthRatio,
    backgroundColor: colors.grey68 + '20',
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4 * heightRatio,
  },
  commentUsername: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
    marginRight: 8 * widthRatio,
  },
  commentTime: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
  },
  commentText: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.black,
    lineHeight: 18 * heightRatio,
  },
  repliesContainer: {
    marginTop: 8 * heightRatio,
  },
  emptyComments: {
    alignItems: 'center',
    paddingVertical: 32 * heightRatio,
  },
  emptyCommentsText: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.grey68,
    marginBottom: 4 * heightRatio,
  },
  emptyCommentsSubtext: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
  },
});
