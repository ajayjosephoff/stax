import { RootState } from '@/redux/store';
import { followUser, getFollowersFollowing } from '@/services/edgeFunctions';
import { colors, font, fontSize } from '@/themes';
import { heightRatio, widthRatio } from '@/utilities/dimensions';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

interface User {
    id: string;
    username: string;
    name: string;
    avatar_url: string;
    followers_count: number;
    relationship: {
        isFollowing: boolean;
        hasPendingRequest: boolean;
        isOwnProfile: boolean;
    };
}

const FollowersScreen = () => {
    const router = useRouter();
    const { initialTab, userId: targetUserId, username } = useLocalSearchParams();
    const currentUser = useSelector((state: RootState) => state.auth.user);
    
    const [activeTab, setActiveTab] = useState(parseInt(initialTab as string) || 0);
    const [searchQuery, setSearchQuery] = useState('');
    const [followersData, setFollowersData] = useState<User[]>([]);
    const [followingData, setFollowingData] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [followersCount, setFollowersCount] = useState(0);
    const [followingCount, setFollowingCount] = useState(0);
    const flatListRef = useRef<FlatList>(null);

    const userId = targetUserId || currentUser?.id;

    useEffect(() => {
        if (initialTab) {
            const tabIndex = parseInt(initialTab as string);
            setActiveTab(tabIndex);
            setTimeout(() => {
                flatListRef.current?.scrollToIndex({ index: tabIndex, animated: false });
            }, 100);
        }
    }, [initialTab]);

    useEffect(() => {
        fetchData();
    }, [userId]);

    const fetchData = async () => {
        if (!userId) return;

        try {
            setLoading(true);

            // Fetch both followers and following
            const [followersResponse, followingResponse] = await Promise.all([
                getFollowersFollowing({ userId, type: 'followers', limit: 50 }),
                getFollowersFollowing({ userId, type: 'following', limit: 50 }),
            ]);

            if (followersResponse.success) {
                setFollowersData(followersResponse.users);
                setFollowersCount(followersResponse.users.length);
            }

            if (followingResponse.success) {
                setFollowingData(followingResponse.users);
                setFollowingCount(followingResponse.users.length);
            }
        } catch (error) {
            console.error('Error fetching followers/following:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTabPress = (index: number) => {
        setActiveTab(index);
        flatListRef.current?.scrollToIndex({ index, animated: true });
    };

    const handleFollowToggle = async (targetUser: User) => {
        const action = targetUser.relationship.isFollowing
            ? 'unfollow'
            : targetUser.relationship.hasPendingRequest
            ? 'cancel_request'
            : 'follow';

        try {
            const response = await followUser(targetUser.id, action);
            
            if (response.success) {
                // Refresh data
                fetchData();
            }
        } catch (error) {
            console.error('Follow error:', error);
        }
    };

    const renderUserItem = ({ item }: { item: User }) => {
        const { relationship } = item;

        return (
            <TouchableOpacity
                style={styles.userItem}
                onPress={() => {
                    if (relationship.isOwnProfile) {
                        router.push('/(tabs)/profile');
                    } else {
                        router.push(`/(zShared)/publicProfile?userId=${item.id}`);
                    }
                }}>
                <Image source={{ uri: item.avatar_url || 'https://i.pravatar.cc/150?img=1' }} style={styles.userAvatar} />
                <View style={styles.userInfo}>
                    <Text style={styles.username}>{item.username}</Text>
                    <Text style={styles.fullName}>{item.name || item.username}</Text>
                </View>

                {!relationship.isOwnProfile && (
                    <>
                        {relationship.isFollowing ? (
                            <TouchableOpacity
                                style={styles.followingButton}
                                onPress={() => handleFollowToggle(item)}>
                                <Text style={styles.followingButtonText}>Following</Text>
                            </TouchableOpacity>
                        ) : relationship.hasPendingRequest ? (
                            <TouchableOpacity
                                style={styles.requestedButton}
                                onPress={() => handleFollowToggle(item)}>
                                <Text style={styles.requestedButtonText}>Requested</Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={{ paddingRight: 10 * widthRatio }}
                                onPress={() => handleFollowToggle(item)}>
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
            </TouchableOpacity>
        );
    };

    const renderTabContent = ({ item, index }: { item: any; index: number }) => {
        const data = index === 0 ? followersData : followingData;
        const filteredData = data.filter(user =>
            user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.name?.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if (loading) {
            return (
                <View style={[styles.tabContent, styles.centerContent]}>
                    <ActivityIndicator size="large" color={colors.primary || '#000'} />
                </View>
            );
        }

        if (filteredData.length === 0) {
            return (
                <View style={[styles.tabContent, styles.centerContent]}>
                    <Text style={styles.emptyText}>
                        {searchQuery
                            ? 'No users found'
                            : index === 0
                            ? 'No followers yet'
                            : 'Not following anyone yet'}
                    </Text>
                </View>
            );
        }

        return (
            <View style={styles.tabContent}>
                <FlatList
                    data={filteredData}
                    renderItem={renderUserItem}
                    keyExtractor={item => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContainer}
                />
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{username || 'Profile'}</Text>
                <View style={styles.placeholder} />
            </View>

            {/* Tab Bar */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 0 && styles.activeTab]}
                    onPress={() => handleTabPress(0)}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[styles.tabText, activeTab === 0 && styles.activeTabText]}>
                            Followers
                        </Text>
                        <Text style={[styles.tabCount, activeTab === 0 && styles.activeTabCount]}>
                            {'\t'}
                            {followersCount >= 1000
                                ? `${(followersCount / 1000).toFixed(1)}k`
                                : followersCount}
                        </Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, activeTab === 1 && styles.activeTab]}
                    onPress={() => handleTabPress(1)}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={[styles.tabText, activeTab === 1 && styles.activeTabText]}>
                            Following
                        </Text>
                        <Text style={[styles.tabCount, activeTab === 1 && styles.activeTabCount]}>
                            {'\t'}
                            {followingCount >= 1000
                                ? `${(followingCount / 1000).toFixed(1)}k`
                                : followingCount}
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color={colors.grey68} />
                <TextInput
                    style={styles.searchInput}
                    placeholder={activeTab === 0 ? 'Search followers' : 'Search following'}
                    placeholderTextColor={colors.grey68}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Content */}
            <FlatList
                ref={flatListRef}
                data={[{ key: 'followers' }, { key: 'following' }]}
                renderItem={renderTabContent}
                keyExtractor={item => item.key}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(event) => {
                    const index = Math.round(event.nativeEvent.contentOffset.x / width);
                    setActiveTab(index);
                }}
                scrollEventThrottle={16}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16 * widthRatio,
        paddingBottom: 16 * heightRatio,
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: fontSize.large,
        fontFamily: font.semiBold,
        color: colors.black,
    },
    placeholder: {
        width: 40,
    },
    tabContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: colors.grey68 + '30',
    },
    tab: {
        flex: 1,
        paddingVertical: 16 * heightRatio,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: colors.black,
    },
    tabText: {
        fontSize: fontSize.average,
        fontFamily: font.medium,
        color: colors.grey68,
    },
    activeTabText: {
        color: colors.black,
    },
    tabCount: {
        fontSize: fontSize.small,
        fontFamily: font.regular,
        color: colors.grey68,
        marginTop: 2,
    },
    activeTabCount: {
        color: colors.black,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16 * widthRatio,
        marginVertical: 16 * heightRatio,
        paddingHorizontal: 12 * widthRatio,
        paddingVertical: 12 * heightRatio,
        backgroundColor: colors.grey68 + '10',
        borderRadius: 8,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8 * widthRatio,
        fontSize: fontSize.average,
        fontFamily: font.regular,
        color: colors.black,
    },
    tabContent: {
        width: width,
        flex: 1,
    },
    centerContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContainer: {
        paddingHorizontal: 16 * widthRatio,
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12 * heightRatio,
    },
    userAvatar: {
        width: 48 * widthRatio,
        height: 48 * heightRatio,
        borderRadius: 24 * widthRatio,
    },
    userInfo: {
        flex: 1,
        marginLeft: 12 * widthRatio,
    },
    username: {
        fontSize: fontSize.average,
        fontFamily: font.semiBold,
        color: colors.black,
    },
    fullName: {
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
    },
    followButtonText: {
        color: colors.background,
        fontSize: fontSize.small,
        fontFamily: font.semiBold,
    },
    followingButtonText: {
        color: colors.black,
        fontSize: fontSize.small,
        fontFamily: font.semiBold,
    },
    requestedButtonText: {
        color: colors.grey68,
        fontSize: fontSize.small,
        fontFamily: font.semiBold,
    },
    emptyText: {
        fontSize: fontSize.average,
        fontFamily: font.regular,
        color: colors.grey68,
    },
});

export default FollowersScreen;