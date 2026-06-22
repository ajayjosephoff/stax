import AnimatedGradientButton from '@/components/buttons/GradientButton';
import BackIconHeader from '@/components/header/BackIconHeader';
import NotificationShimmer from '@/components/shimmer/notification';
import { RootState } from '@/redux/store';
import { fetchBlockedUsers, unblockUser } from '@/services/edgeFunctions';
import { colors, font, fontSize } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';

import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

interface BlockedUser {
  block_id: string;
  blocked_at: string;
  user: {
    id: string;
    username: string;
    name: string;
    avatar_url: string;
    bio: string;
    followers_count: number;
    following_count: number;
    post_count: number;
  };
}

const BlockedAccounts = () => {
  const profile = useSelector((state: RootState) => state.auth.profile);
  const router = useRouter();
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnBlocking, setIsUnBlocking] = useState(false);

  const [unblockingId, setUnblockingId] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    loadBlockedUsers();
  }, []);

  const loadBlockedUsers = async (loadMore = false) => {
    try {
      if (!loadMore) {
        setIsLoading(true);
      }

      const currentOffset = loadMore ? offset : 0;
      const result = await fetchBlockedUsers(profile?.id, 20, currentOffset);

      if (result.success) {
        if (loadMore) {
          setBlockedUsers(prev => [...prev, ...result.blocked_users]);
        } else {
          setBlockedUsers(result.blocked_users);
        }
        setHasMore(result.has_more);
        setOffset(currentOffset + 20);
      }
    } catch (error) {
      console.error('Error fetching blocked users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnblock = async (userId: string) => {
    try {
      setIsUnBlocking(true);
      setUnblockingId(userId);

      const result = await unblockUser(profile?.id, userId);

      if (result.success) {
        // Remove user from the list
        setBlockedUsers(prev => prev.filter(item => item.user.id !== userId));
      }
    } catch (error) {
      console.error('Error unblocking user:', error);
    } finally {
      setUnblockingId(null);
      setIsUnBlocking(false);
    }
  };

  const renderBlockedUser = ({ item }: { item: BlockedUser }) => {
    const isUnblocking = unblockingId === item.user.id;

    return (
      <View style={styles.userCard}>
        <TouchableOpacity
          style={styles.userInfo}
          onPress={() => {
            // Navigate to user profile (optional)
            // router.push(`/profile/${item.user.id}`);
          }}>
          <Image source={{ uri: item.user.avatar_url }} style={styles.avatar} contentFit="cover" />
          <View style={styles.userDetails}>
            <Text style={styles.userName} numberOfLines={1}>
              {item.user.name}
            </Text>
            <Text style={styles.userUsername} numberOfLines={1}>
              @{item.user.username}
            </Text>
          </View>
        </TouchableOpacity>

        <AnimatedGradientButton
          title="Unblock"
          onPress={() => handleUnblock(item.user.id)}
          borderRadius={1234}
          height={30}
          width={81}
          textStyle={styles.unblockButtonText}
          isLoading={isUnblocking}
        />
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No Blocked Accounts</Text>
      <Text style={styles.emptySubtext}>
        Accounts you block will appear here.{'\n'}
        You won't see their posts or profile.
      </Text>
    </View>
  );

  const handleLoadMore = () => {
    if (hasMore && !isLoading) {
      loadBlockedUsers(true);
    }
  };

  return (
    <View style={styles.container}>
      <BackIconHeader title="Blocked Accounts" disableBack={isUnBlocking}/>

      {isLoading && blockedUsers.length === 0 ? (
        <NotificationShimmer />
      ) : blockedUsers.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={blockedUsers}
          renderItem={renderBlockedUser}
          keyExtractor={item => item.block_id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={renderEmptyState}
        />
      )}
    </View>
  );
};

export default BlockedAccounts;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContainer: {
    padding: 20 * widthRatio,
    paddingTop: 16 * heightRatio,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12 * heightRatio,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12 * widthRatio,
  },
  avatar: {
    width: 48 * widthRatio,
    height: 48 * heightRatio,
    borderRadius: 24,
    backgroundColor: colors.grey68 + '20',
  },
  userDetails: {
    marginLeft: 12 * widthRatio,
    flex: 1,
  },
  userName: {
    fontSize: fontSize.average,
    fontFamily: font.semiBold,
    color: colors.black,
    marginBottom: 2,
  },
  userUsername: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
    color: colors.grey68,
  },
  separator: {
    height: 1,
    backgroundColor: '#EFEFEF',
    marginVertical: 4 * heightRatio,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  emptyTitle: {
    fontSize: fontSize.veryLarge,
    fontFamily: font.bold,
    color: colors.black,
    marginBottom: 12 * heightRatio,
  },
  unblockButtonText: {
    fontSize: fontSize.small,
    fontFamily: font.regular,
  },
  emptySubtext: {
    fontSize: fontSize.average,
    fontFamily: font.regular,
    color: colors.grey68,
    textAlign: 'center',
    lineHeight: 22,
  },
});
