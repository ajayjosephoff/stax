import { addComment } from '@/services/edgeFunctions';
import { colors, font, fontSize, Images } from '@/themes';
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';

const SCREEN_HEIGHT = Dimensions.get('window').height;

export type CommentsActionSheetHandle = {
  show: () => void;
  hide: () => void;
};

interface Comment {
  id: string;
  user: {
    name: string;
    avatar: string;
  };
  comment: string;
  time: string;
  likes: number;
  isLiked?: boolean;
}

interface CommentsActionSheetProps {
  post: {
    id: string;
    user: {
      name: string;
      avatar: string;
    };
    image: string;
    caption: string;
    comments: number;
  };
  currentUser?: {
    avatar_url?: string;
    full_name?: string;
  };
  comments: {
    id: string;
    content: string;
    created_at: string;
    profiles: {
      name: string;
      avatar_url: string;
    };
  }[];
}

const EmptyComments = () => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyText}>No comments yet. Be the first to comment!</Text>
  </View>
);

const CommentsActionSheet = forwardRef<CommentsActionSheetHandle, CommentsActionSheetProps>(
  ({ post, currentUser, comments }, ref) => {
    const actionSheetRef = useRef<ActionSheetRef>(null);
    const [localComments, setLocalComments] = useState<Comment[]>([]);
    const [commentText, setCommentText] = useState('');
    const [inputHeight, setInputHeight] = useState(36);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(20)).current;

    useImperativeHandle(ref, () => ({
      show: () => actionSheetRef.current?.show(),
      hide: () => actionSheetRef.current?.hide(),
    }));

    useEffect(() => {
      if (comments && comments.length > 0) {
        const formatted = comments.map(c => ({
          id: c.id,
          user: { name: c.profiles?.name || 'Unknown', avatar: c.profiles?.avatar_url || '' },
          comment: c.content,
          time: new Date(c.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          likes: 0,
        }));
        setLocalComments(formatted);

        // Trigger animation
        Animated.parallel([
          Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
        ]).start();
      }
    }, [comments]);

    const handleSendComment = async () => {
      if (!commentText.trim()) return;

      const newComment: Comment = {
        id: Date.now().toString(),
        user: {
          name: currentUser?.full_name || 'You',
          avatar: currentUser?.avatar_url || 'https://i.pravatar.cc/40?img=8',
        },
        comment: commentText,
        time: 'now',
        likes: 0,
        isLiked: false,
      };

      setLocalComments(prev => [...prev, newComment]);
      setCommentText('');
      setInputHeight(36);

      try {
        const res = await addComment(post.id, commentText);
      } catch (error) {}
    };

    const handleContentSizeChange = (event: any) => {
      const { height } = event.nativeEvent.contentSize;
      setInputHeight(Math.min(Math.max(36, height), 100));
    };

    const handleLikeComment = (commentId: string) => {
      setLocalComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? { ...c, isLiked: !c.isLiked, likes: c.isLiked ? c.likes - 1 : c.likes + 1 }
            : c
        )
      );
    };

    const renderComment = ({ item }: { item: Comment }) => (
      <Animated.View
        style={[styles.commentItem, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <Image source={{ uri: item.user.avatar }} style={styles.commentAvatar} />
        <View style={styles.commentContent}>
          <Text style={styles.commentUsername}>{item.user.name}</Text>
          <Text style={styles.commentText}>{item.comment}</Text>
          <View style={styles.commentMeta}>
            <Text style={styles.commentTime}>{item.time}</Text>
            <TouchableOpacity onPress={() => handleLikeComment(item.id)}>
              <Text style={[styles.commentAction, item.isLiked && styles.likedAction]}>Like</Text>
            </TouchableOpacity>
            {item.likes > 0 && <Text style={styles.commentLikes}>{item.likes}</Text>}
          </View>
        </View>
      </Animated.View>
    );

    return (
      <ActionSheet
        statusBarTranslucent={false}
        ref={actionSheetRef}
        containerStyle={styles.sheetContainer}
        drawUnderStatusBar={false}
        keyboardHandlerEnabled={true}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Comments</Text>
        </View>

        <FlatList
          ListEmptyComponent={EmptyComments}
          data={localComments}
          renderItem={renderComment}
          keyExtractor={item => item.id}
          style={styles.commentsList}
          contentContainerStyle={styles.commentsContainer}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
        />

        <View style={styles.inputContainer}>
          <Image
            source={{ uri: currentUser?.avatar_url || 'https://i.pravatar.cc/40?img=8' }}
            style={styles.inputAvatar}
          />
          <View style={[styles.commentContainer, { minHeight: inputHeight + 16 }]}>
            <TextInput
              style={[styles.textInput, { height: Math.max(36, inputHeight) }]}
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Add a comment..."
              placeholderTextColor={colors.grey68}
              multiline
              onContentSizeChange={handleContentSizeChange}
              maxLength={500}
              keyboardType="default"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            <TouchableOpacity
              onPress={handleSendComment}
              style={[styles.sendButton, { opacity: commentText.trim() ? 1 : 0.5 }]}
              disabled={!commentText.trim()}>
              <Image source={Images.main.send} style={styles.sendIcon} />
            </TouchableOpacity>
          </View>
        </View>
      </ActionSheet>
    );
  }
);

const styles = StyleSheet.create({
  sheetContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.9,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontFamily: font.semiBold,
    fontSize: fontSize.large,
    color: colors.black,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
  commentsList: {
    flexGrow: 0,
  },
  commentsContainer: {
    paddingVertical: 8,
  },
  commentItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  commentContent: { flex: 1 },
  commentUsername: {
    fontFamily: font.semiBold,
    fontSize: fontSize.small,
    color: colors.black,
  },
  commentText: {
    fontFamily: font.regular,
    fontSize: fontSize.average,
    color: colors.black,
    marginTop: 2,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  commentTime: {
    fontFamily: font.regular,
    fontSize: fontSize.small,
    color: colors.grey68,
    marginRight: 12,
  },
  commentAction: {
    fontFamily: font.regular,
    fontSize: fontSize.small,
    color: colors.grey68,
    marginRight: 8,
  },
  likedAction: { color: colors.error },
  commentLikes: {
    fontFamily: font.regular,
    fontSize: fontSize.small,
    color: colors.grey68,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopColor: colors.inputBorder,
    borderTopWidth: 1,
    backgroundColor: colors.background,
  },
  inputAvatar: {
    width: 34,
    height: 34,
    borderRadius: 18,
    marginRight: 12,
    resizeMode: 'center',
  },
  commentContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: colors.inputFill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 116,
  },
  textInput: {
    flex: 1,
    fontFamily: font.regular,
    fontSize: fontSize.average,
    color: colors.black,
    paddingVertical: 8,
    textAlignVertical: 'center',
  },
  sendButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  sendIcon: { width: 14, height: 14 },
});

export default CommentsActionSheet;
