import { api } from '@/utilities/api';

export const deleteUser = async () => {
  try {
    const res = await api.post('/delete-user');
    return res.data;
  } catch (error) {
    console.error('Error deleting profile:', error);
    throw error;
  }
};

export const createProfile = async (profileData: object) => {
  try {
    const response = await api.post('/create-profile', profileData);
    return response.data;
  } catch (error) {
    console.error('Error creating profile:', error);
    throw error;
  }
};

export const editProfile = async (profileData: object) => {
  try {
    const response = await api.post('/edit-profile', profileData);
    return response.data;
  } catch (error) {
    console.error('Error creating profile:', error);
    throw error;
  }
};

export const getPostById = async (postId: string) => {
  try {
    const response = await api.get(`/post-by-id?post_id=${postId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching post:', error);
    throw error;
  }
};

export const checkUsername = async (username: string) => {
  try {
    const response = await api.post('/check-username', { username });
    return response.data;
  } catch (error) {
    console.error('Error checking username:', error);
    throw error;
  }
};

export const fetchProfile = async (userId: string) => {
  const response = await api.post('/fetch-profile', { userId });
  return response.data;
};

export const createPost = async (post: {
  caption: string;
  allowComments: boolean;
  images: string[];
}) => {
  const response = await api.post('/create-post', post);
  return response.data;
};

export const deletePost = async (postId: string) => {
  const response = await api.post('/delete-post', { post_id: postId });
  return response.data;
};

export const getMyPosts = async (userId: string) => {
  const response = await api.post('/my-posts', { userId });
  return response.data;
};

export const addComment = async (postId: string, content: string) => {
  const response = await api.post('/create-comment', {
    post_id: postId,
    content,
  });
  return response.data;
};

export const blockUser = async (userId: string, blockId: string) => {
  const response = await api.post('/block-user', {
    user: { id: userId },
    blocked_id: blockId,
  });
  return response.data;
};

export const fetchBlockedUsers = async (userId: string, limit: number = 20, offset: number = 0) => {
  const response = await api.post('/get-blocked-users', {
    user: { id: userId },
    limit,
    offset,
  });
  return response.data;
};

export const unblockUser = async (userId: string, blockedId: string) => {
  const response = await api.post('/unblock-user', {
    user: { id: userId },
    blocked_id: blockedId,
  });
  return response.data;
};

export const updateUserPushToken = async (userId: string, expoPushToken: string) => {
  const response = await api.post('/update-push-token', {
    user_id: userId,
    expo_push_token: expoPushToken,
  });

  return response.data;
};

export const getProfile = async (params: { userId?: string; username?: string }) => {
  try {
    const queryParams = new URLSearchParams();
    if (params.userId) queryParams.append('userId', params.userId);
    if (params.username) queryParams.append('username', params.username);

    const response = await api.get(`/get-profile?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching profile:', error);
    throw error;
  }
};

// ✅ Get own profile (using authenticated user's ID)
export const getMyProfile = async () => {
  try {
    // Assuming your auth state has the current user's ID
    const response = await api.get('/get-profile');
    return response.data;
  } catch (error) {
    console.error('Error fetching own profile:', error);
    throw error;
  }
};

export const discoverUsers = async (params: {
  type?: 'new_joiners' | 'search';
  query?: string;
  limit?: number;
}) => {
  try {
    const queryParams = new URLSearchParams();
    if (params.type) queryParams.append('type', params.type);
    if (params.query) queryParams.append('query', params.query);
    if (params.limit) queryParams.append('limit', params.limit.toString());

    const response = await api.get(`/discover-users?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error discovering users:', error);
    throw error;
  }
};

// ✅ Follow/Unfollow user
export const followUser = async (
  targetUserId: string,
  action: 'follow' | 'unfollow' | 'cancel_request'
) => {
  try {
    const response = await api.post('/follow-user', {
      target_user_id: targetUserId,
      action,
    });
    return response.data;
  } catch (error) {
    console.error('Error following user:', error);
    throw error;
  }
};

export const getFollowersFollowing = async (params: {
  userId: string;
  type: 'followers' | 'following';
  limit?: number;
  offset?: number;
}) => {
  try {
    const queryParams = new URLSearchParams();
    queryParams.append('user_id', params.userId);
    queryParams.append('type', params.type);
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());

    const response = await api.get(`/get-followers-following?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching followers/following:', error);
    return {
      success: false,
      users: [],
      error: error.response?.data?.error || 'Failed to fetch data',
    };
  }
};

export const getNotifications = async (params?: { limit?: number; offset?: number }) => {
  try {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());

    const response = await api.get(`/get-notifications?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return {
      success: false,
      notifications: [],
      error: error.response?.data?.error || 'Failed to fetch notifications',
    };
  }
};

// ✅ Manage follow request (accept/reject)
export const manageFollowRequest = async (requestId: string, action: 'accept' | 'reject') => {
  try {
    const response = await api.post('/manage-follow-request', {
      request_id: requestId,
      action,
    });
    return response.data;
  } catch (error) {
    console.error('Error managing follow request:', error);
    return { success: false, error: error.response?.data?.error || 'Failed to manage request' };
  }
};

// ✅ Mark notifications as seen
export const markNotificationsSeen = async (notificationIds?: string[]) => {
  try {
    const response = await api.post('/mark-notifications-seen', {
      notification_ids: notificationIds,
    });
    return response.data;
  } catch (error) {
    console.error('Error marking notifications as seen:', error);
    return { success: false, error: error.response?.data?.error || 'Failed to mark as seen' };
  }
};

export const getFeed = async (params?: { limit?: number; offset?: number }) => {
  try {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());

    const response = await api.get(`/get-feed?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching feed:', error);
    return {
      success: false,
      posts: [],
      error: error.response?.data?.error || 'Failed to fetch feed',
    };
  }
};

// ✅ Like/Unlike post
export const likePost = async (postId: string, action: 'like' | 'unlike') => {
  try {
    const response = await api.post('/like-post', {
      post_id: postId,
      action,
    });
    return response.data;
  } catch (error) {
    console.error('Error liking post:', error);
    return { success: false, error: error.response?.data?.error || 'Failed to like post' };
  }
};
