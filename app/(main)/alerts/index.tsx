import NotificationShimmer from '@/components/shimmer/notification';
import { markAllRead } from '@/redux/reducers/notificationReducer';
import { RootState } from '@/redux/store';
import {
  followUser,
  getNotifications,
  manageFollowRequest,
  markNotificationsSeen,
} from '@/services/edgeFunctions';
import { colors, font, fontSize, Images } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

interface Notification {
  id: string;
  type: string;
  sender: {
    id: string;
    username: string;
    name: string;
    avatar_url: string;
    is_public?: boolean;
    relationship?: {
      isFollowing: boolean;
      hasPendingRequest: boolean;
      isOwnProfile: boolean;
    };
  };
  text: string;
  created_at: string;
  seen: boolean;
  post?: {
    id: string;
    caption: string;
    thumbnail: string;
  };
}

const NotificationsScreen = () => {
  const router = useRouter();
  const profile = useSelector((state: RootState) => state.auth.profile);
  const dispatch = useDispatch();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [followRequests, setFollowRequests] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [counts, setCounts] = useState({
    total: 0,
    unseen: 0,
    pendingRequests: 0,
  });

  const fetchNotifications = async (isRefreshing = false) => {
    try {
      if (!isRefreshing) setLoading(true);

      const response = await getNotifications({ limit: 50 });

      if (response.success) {
        const requests = response.followRequests || [];
        const notifs = response.notifications?.filter(n => n.type !== 'follow_request') || [];

        setFollowRequests(requests);
        setNotifications(notifs);
        setCounts(response.counts || { total: 0, unseen: 0, pendingRequests: 0 });

        // Mark all as seen after viewing
        if (response.counts?.unseen > 0) {
          setTimeout(() => {
            markNotificationsSeen();
          }, 2000);
        }
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    dispatch(markAllRead());
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchNotifications();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotifications(true);
  };

  const handleAcceptRequest = async (requestId: string, requesterId: string) => {
    try {
      const response = await manageFollowRequest(requestId, 'accept');

      if (response.success) {
        // Remove from follow requests
        setFollowRequests(prev => prev.filter(req => req.id !== requestId));

        // Add to notifications as accepted
        const acceptedRequest = followRequests.find(req => req.id === requestId);
        if (acceptedRequest) {
          setNotifications(prev => [
            {
              ...acceptedRequest,
              type: 'follow',
              text: 'started following you',
              created_at: new Date().toISOString(),
            },
            ...prev,
          ]);
        }

        // Update counts
        setCounts(prev => ({
          ...prev,
          pendingRequests: Math.max(0, prev.pendingRequests - 1),
        }));
      }
    } catch (error) {
      console.error('Error accepting request:', error);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      const response = await manageFollowRequest(requestId, 'reject');

      if (response.success) {
        setFollowRequests(prev => prev.filter(req => req.id !== requestId));
        setCounts(prev => ({
          ...prev,
          pendingRequests: Math.max(0, prev.pendingRequests - 1),
        }));
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
    }
  };

  const handleFollowBack = async (userId: string) => {
    try {
      await followUser(userId, 'follow');
      fetchNotifications();
    } catch (error) {
      console.error('Error following back:', error);
    }
  };

  const handleNotificationPress = (notification: Notification) => {
    if (notification.post) {
      router.push(`/(zShared)/postDetail?postId=${notification.post.id}`);
    } else if (notification.type === 'follow') {
      router.push(`/(zShared)/publicProfile?userId=${notification.sender.id}`);
    }
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return `${Math.floor(seconds / 604800)}w ago`;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return Images.main.like;
      case 'comment':
        return Images.main.comment;
      case 'follow':
        return Images.main.follow;
      default:
        return Images.main.like;
    }
  };

  const getIconBackground = (type: string) => {
    switch (type) {
      case 'like':
        return '#FF3B58';
      case 'comment':
        return '#4E9FFF';
      case 'follow':
        return '#8B5CF6';
      default:
        return '#FF3B58';
    }
  };

  const renderFollowRequest = ({ item }: { item: Notification }) => (
    <View style={styles.notificationItem}>
      <TouchableOpacity
        style={styles.avatarContainer}
        onPress={() => router.push(`/(zShared)/publicProfile?userId=${item.sender.id}`)}>
        <Image source={{ uri: item.sender.avatar_url }} style={styles.avatar} />
      </TouchableOpacity>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationText}>
          <Text style={styles.username}>{item.sender.name || item.sender.username}</Text>
          <Text style={styles.action}> {item.text}</Text>
        </Text>
        <Text style={styles.time}>{getTimeAgo(item.created_at)}</Text>
      </View>
      <View style={styles.requestActions}>
        <TouchableOpacity
          style={styles.confirmButton}
          onPress={() => handleAcceptRequest(item.id, item.sender.id)}>
          <Text style={styles.confirmButtonText}>Confirm</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => handleRejectRequest(item.id)}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderNotification = ({ item }: { item: Notification }) => {
    const relationship = item.sender.relationship;

    return (
      <TouchableOpacity
        style={[styles.notificationItem, !item.seen && styles.unseenNotification]}
        onPress={() => handleNotificationPress(item)}>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: item.sender.avatar_url }} style={styles.avatar} />
          <View style={[styles.iconBadge, { backgroundColor: getIconBackground(item.type) }]}>
            <Image source={getNotificationIcon(item.type)} style={styles.badgeIcon} />
          </View>
        </View>
        <View style={styles.notificationContent}>
          <Text style={styles.notificationText}>
            <Text style={styles.username}>{item.sender.name || item.sender.username}</Text>
            <Text style={styles.action}> {item.text}</Text>
          </Text>
          <Text style={styles.time}>{getTimeAgo(item.created_at)}</Text>
        </View>

        {/* Follow Button with different states */}
        {item.type === 'follow' && !relationship?.isOwnProfile && (
          <>
            {relationship?.isFollowing ? (
              <TouchableOpacity
                style={styles.followingButton}
                onPress={() => handleFollowBack(item.sender.id)}>
                <Text style={styles.followingButtonText}>Following</Text>
              </TouchableOpacity>
            ) : relationship?.hasPendingRequest ? (
              <TouchableOpacity
                style={styles.requestedButton}
                onPress={() => handleFollowBack(item.sender.id)}>
                <Text style={styles.requestedButtonText}>Requested</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => handleFollowBack(item.sender.id)}>
                <LinearGradient
                  colors={['#9333EA', '#2563EB']}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.followButton}>
                  <Text style={styles.followButtonText}>Follow</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
          </>
        )}

        {item.post?.thumbnail && (
          <Image source={{ uri: item.post.thumbnail }} style={styles.postThumbnail} />
        )}
      </TouchableOpacity>
    );
  };

  // if (loading) {
  //   return (
  //     <View style={[styles.container]}>
  //       <NotificationShimmer />
  //       {/* <ActivityIndicator size="large" color={colors.primary || '#000'} /> */}
  //     </View>
  //   );
  // }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
      </View>

      {loading ? (
        // 🔹 Show shimmer while loading
        <NotificationShimmer />
      ) : (
        // 🔹 Show list after loading
        <FlatList
          data={[]}
          renderItem={() => null}
          bounces={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          ListHeaderComponent={
            <>
              {/* Follow Requests Section */}
              {followRequests.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Follow Requests</Text>
                    <Text style={styles.sectionCount}>{followRequests.length}</Text>
                  </View>
                  {followRequests.map(request => (
                    <View key={request.id}>{renderFollowRequest({ item: request })}</View>
                  ))}
                </View>
              )}

              {/* Recent Notifications */}
              {notifications.length > 0 && (
                <View style={styles.section}>
                  {followRequests.length > 0 && (
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>Recent</Text>
                    </View>
                  )}
                  {notifications.map(notification => (
                    <View key={notification.id}>{renderNotification({ item: notification })}</View>
                  ))}
                </View>
              )}

              {/* Empty State */}
              {notifications.length === 0 && followRequests.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No notifications yet</Text>
                  <Text style={styles.emptySubtext}>
                    When someone likes or comments on your posts, you'll see it here
                  </Text>
                </View>
              )}
            </>
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16 * heightRatio,
    backgroundColor: colors.background,
  },
  headerTitle: {
    fontSize: fontSize.large,
    fontFamily: font.semiBold,
    color: colors.black,
    textAlign: 'center',
  },
  listContent: {
    paddingTop: 8,
  },
  section: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: fontSize.medium,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  sectionCount: {
    fontSize: fontSize.medium,
    fontFamily: font.semiBold,
    color: colors.grey68,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background,
  },
  unseenNotification: {
    backgroundColor: colors.grey68 + '08',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  badgeIcon: {
    width: 12,
    height: 12,
    resizeMode: 'contain',
    tintColor: colors.white,
  },
  notificationContent: {
    flex: 1,
    justifyContent: 'center',
  },
  notificationText: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.black,
    lineHeight: 20,
  },
  username: {
    fontFamily: font.semiBold,
    color: colors.black,
  },
  action: {
    fontFamily: font.regular,
    color: colors.black,
  },
  time: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
    marginTop: 2,
  },
  followButton: {
    height: 30 * heightRatio,
    width: 70 * widthRatio,
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  followButtonText: {
    fontSize: fontSize.small,
    fontFamily: font.semiBold,
    color: colors.white,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.grey68,
    height: 30 * heightRatio,
    width: 90 * widthRatio,
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  followingButtonText: {
    fontSize: fontSize.small,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  requestedButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.grey68,
    height: 30 * heightRatio,
    width: 90 * widthRatio,
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  requestedButtonText: {
    fontSize: fontSize.small,
    fontFamily: font.semiBold,
    color: colors.grey68,
  },
  postThumbnail: {
    width: 48,
    height: 48,
    borderRadius: 4,
    marginLeft: 8,
  },
  requestActions: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 8,
  },
  confirmButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  confirmButtonText: {
    fontSize: fontSize.small,
    fontFamily: font.semiBold,
    color: colors.white,
  },
  deleteButton: {
    backgroundColor: colors.inputFill,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.inputBorder,
  },
  deleteButtonText: {
    fontSize: fontSize.small,
    fontFamily: font.semiBold,
    color: colors.black,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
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
  },
});

export default NotificationsScreen;
