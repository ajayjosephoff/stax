import ProfileListItem from '@/components/ProfileListItem';
import SearchBar from '@/components/SearchBar';
import { ThemedText } from '@/components/themed-text';
import { discoverUsers, followUser } from '@/services/edgeFunctions';
import { colors } from '@/themes';
import { metrics } from '@/utilities/dimensions';
import { getSearchHistory, removeSearchTerm, saveSearchTerm } from '@/utilities/mmkv';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

export default function Discover() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [query, setQuery] = useState('');
  const [recents, setRecents] = useState<string[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);


  useEffect(() => {
    setRecents(getSearchHistory());
  }, []);

  const {
    data: newJoinersData,
    isLoading: newJoinersLoading,
    refetch: refetchNewJoiners,
  } = useQuery({
    queryKey: ['discover', 'newJoiners'],
    queryFn: async () => {
      const response = await discoverUsers({ type: 'new_joiners' });
      return response?.users ?? [];
    },
    staleTime: 1000 * 60 * 5,
  });

  const { data: searchData, refetch: refetchSearch } = useQuery({
    queryKey: ['discover', 'search', query],
    queryFn: async () => {
      if (!query.trim()) return [];
      const response = await discoverUsers({ type: 'search', query: query.trim() });
      return response?.users ?? [];
    },
    enabled: false,
  });

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        setSearchLoading(true);
        refetchSearch().finally(() => setSearchLoading(false));
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // ------------------ 🔥 Follow / Unfollow Mutation ------------------
  const followMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: string }) => followUser(id, action),

    onSuccess: () => {
      queryClient.invalidateQueries(['discover']);
    },
  });

  const handleFollowAction = (user: any) => {
    const action = user.relationship?.isFollowing
      ? 'unfollow'
      : user.relationship?.hasPendingRequest
      ? 'cancel_request'
      : 'follow';

    followMutation.mutate({ id: user.id, action });
  };

  
  const handleSearchSubmit = (text: string) => {
    if (!text.trim()) return;

    saveSearchTerm(text.trim());
    setRecents(getSearchHistory());
  };

  const handleRemoveRecent = (term: string) => {
    setRecents(removeSearchTerm(term));
  };

  const handleProfilePress = (userId: string, username: string) => {
    saveSearchTerm(username);
    setRecents(getSearchHistory());
    router.push(`/(zShared)/publicProfile?userId=${userId}`);
  };

  const displayedUsers = query.trim() ? searchData ?? [] : newJoinersData ?? [];

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onClear={() => {
            setQuery('');
            queryClient.removeQueries(['discover', 'search', query]);
          }}
          onSubmitEditing={() => handleSearchSubmit(query)}
        />
      </View>

      {/* Recents Section */}
      {recents.length > 0 && !query && (
        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            Recent
          </ThemedText>
          <View style={styles.chipsWrap}>
            {recents.map(term => (
              <TouchableOpacity key={term} style={styles.chip} onPress={() => setQuery(term)}>
                <ThemedText style={styles.chipText}>{term}</ThemedText>
                <TouchableOpacity style={styles.chipClose} onPress={() => handleRemoveRecent(term)}>
                  <ThemedText style={styles.chipCloseText}>×</ThemedText>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Results Section */}
      <View style={styles.section}>
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
          {query.trim() ? 'Search Results' : 'New joinees in town'}
        </ThemedText>

        {newJoinersLoading || searchLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : displayedUsers.length > 0 ? (
          <FlatList
            data={displayedUsers}
            keyExtractor={item => item.id}
            bounces={false}
            refreshControl={
              <RefreshControl
                refreshing={false}
                onRefresh={() => (query.trim() ? refetchSearch() : refetchNewJoiners())}
              />
            }
            renderItem={({ item }) => (
              <ProfileListItem
                avatarUrl={item.avatar_url}
                name={item.name || item.username}
                handle={item.username}
                followers={`${
                  item.followers_count >= 1000
                    ? `${(item.followers_count / 1000).toFixed(1)}k`
                    : item.followers_count
                } followers`}
                isFollowing={item.relationship?.isFollowing}
                hasRequestPending={item.relationship?.hasPendingRequest}
                onFollow={() => handleFollowAction(item)}
                onPress={() => handleProfilePress(item.id, item.username)}
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            contentContainerStyle={styles.listContent}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>
              {query.trim() ? 'No users found' : 'No new users yet'}
            </ThemedText>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: metrics.marginHorizontal, paddingTop: 12 },
  section: { paddingHorizontal: metrics.marginHorizontal, paddingTop: 18 },
  sectionTitle: { color: colors.black, marginBottom: 12 },
  chipsWrap: { flexDirection: 'column', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12 },
  chipText: { flex: 1, color: colors.lightGrayTitle },
  chipClose: { marginLeft: 8 },
  chipCloseText: { fontSize: 20, color: colors.textGrey },
  listContent: { paddingBottom: 24 },
  separator: { height: 1, backgroundColor: '#F3F4F6' },
  loadingContainer: { paddingVertical: 40, alignItems: 'center' },
  emptyContainer: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { color: colors.grey68 },
});
