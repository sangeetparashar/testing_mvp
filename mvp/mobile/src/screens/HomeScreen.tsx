import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  RefreshControl,
  Button,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { useTheme } from '../providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

interface Story {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  imageUrl: string;
  timestamp: string;
}

interface Post {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  creatorAvatar: string;
  content: string;
  imageUrl?: string;
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  tokenSymbol?: string;
  tokenPrice?: number;
  tokenChange?: number;
}

interface TrendingToken {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
}

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { colors, spacing, typography } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  // Mock data - replace with API calls
  const stories: Story[] = [
    {
      id: '1',
      creatorId: '1',
      creatorName: 'Alex Chen',
      creatorAvatar: 'https://via.placeholder.com/50',
      imageUrl: 'https://via.placeholder.com/300x400',
      timestamp: '2h ago',
    },
    {
      id: '2',
      creatorId: '2',
      creatorName: 'Sarah Kim',
      creatorAvatar: 'https://via.placeholder.com/50',
      imageUrl: 'https://via.placeholder.com/300x400',
      timestamp: '4h ago',
    },
    {
      id: '3',
      creatorId: '3',
      creatorName: 'Mike Johnson',
      creatorAvatar: 'https://via.placeholder.com/50',
      imageUrl: 'https://via.placeholder.com/300x400',
      timestamp: '6h ago',
    },
  ];

  const posts: Post[] = [
    {
      id: '1',
      creatorId: '1',
      creatorName: 'Alex Chen',
      creatorHandle: '@alexchen',
      creatorAvatar: 'https://via.placeholder.com/50',
      content: 'Just launched my creator token! 🚀 Excited to see where this journey takes us. #CreatorEconomy',
      imageUrl: 'https://via.placeholder.com/400x300',
      likes: 1247,
      comments: 89,
      shares: 234,
      timestamp: '2h ago',
      tokenSymbol: 'ALEX',
      tokenPrice: 0.85,
      tokenChange: 12.5,
    },
    {
      id: '2',
      creatorId: '2',
      creatorName: 'Sarah Kim',
      creatorHandle: '@sarahkim',
      creatorAvatar: 'https://via.placeholder.com/50',
      content: 'Amazing community support for my latest project. Thank you all for believing in the vision! 💚',
      likes: 892,
      comments: 156,
      shares: 78,
      timestamp: '4h ago',
      tokenSymbol: 'SARAH',
      tokenPrice: 1.23,
      tokenChange: -2.1,
    },
  ];

  const trendingTokens: TrendingToken[] = [
    {
      id: '1',
      symbol: 'ALEX',
      name: 'Alex Chen Token',
      price: 0.85,
      change24h: 12.5,
      volume24h: 1250000,
      marketCap: 8500000,
    },
    {
      id: '2',
      symbol: 'SARAH',
      name: 'Sarah Kim Token',
      price: 1.23,
      change24h: -2.1,
      volume24h: 890000,
      marketCap: 12300000,
    },
    {
      id: '3',
      symbol: 'MIKE',
      name: 'Mike Johnson Token',
      price: 0.67,
      change24h: 8.7,
      volume24h: 567000,
      marketCap: 6700000,
    },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch fresh data
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderStory = ({ item }: { item: Story }) => (
    <TouchableOpacity style={styles.storyItem}>
      <LinearGradient
        colors={['#00FF3B', '#00CC2E']}
        style={styles.storyGradient}
      >
        <Image source={{ uri: item.creatorAvatar }} style={styles.storyAvatar} />
      </LinearGradient>
      <Text style={styles.storyCreatorName} numberOfLines={1}>
        {item.creatorName}
      </Text>
    </TouchableOpacity>
  );

  const renderPost = ({ item }: { item: Post }) => (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <Image source={{ uri: item.creatorAvatar }} style={styles.postAvatar} />
        <View style={styles.postHeaderInfo}>
          <Text style={styles.postCreatorName}>{item.creatorName}</Text>
          <Text style={styles.postCreatorHandle}>{item.creatorHandle}</Text>
          <Text style={styles.postTimestamp}>{item.timestamp}</Text>
        </View>
        {item.tokenSymbol && (
          <View style={styles.tokenInfo}>
            <Text style={styles.tokenSymbol}>{item.tokenSymbol}</Text>
            <Text style={[styles.tokenPrice, { color: colors.primary }]}>
              ${item.tokenPrice?.toFixed(2)}
            </Text>
            <Text style={[
              styles.tokenChange,
              { color: item.tokenChange && item.tokenChange > 0 ? colors.success : colors.error }
            ]}>
              {item.tokenChange && item.tokenChange > 0 ? '+' : ''}{item.tokenChange?.toFixed(1)}%
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.postContent}>{item.content}</Text>

      {item.imageUrl && (
        <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
      )}

      <View style={styles.postActions}>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="heart-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.postActionText}>{item.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.postActionText}>{item.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="share-outline" size={20} color={colors.textSecondary} />
          <Text style={styles.postActionText}>{item.shares}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTrendingToken = ({ item }: { item: TrendingToken }) => (
    <TouchableOpacity style={styles.trendingTokenItem}>
      <View style={styles.tokenInfo}>
        <Text style={styles.tokenSymbol}>{item.symbol}</Text>
        <Text style={styles.tokenName}>{item.name}</Text>
      </View>
      <View style={styles.tokenPriceInfo}>
        <Text style={styles.tokenPrice}>${item.price.toFixed(2)}</Text>
        <Text style={[
          styles.tokenChange,
          { color: item.change24h > 0 ? colors.success : colors.error }
        ]}>
          {item.change24h > 0 ? '+' : ''}{item.change24h.toFixed(1)}%
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Home</Text>
        <TouchableOpacity style={styles.notificationButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Stories */}
      <View style={styles.storiesContainer}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Stories</Text>
        <FlatList
          data={stories}
          renderItem={renderStory}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storiesList}
        />
      </View>

      {/* Trending Tokens */}
      <View style={styles.trendingContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Trending</Text>
          <TouchableOpacity>
            <Text style={[styles.seeAllText, { color: colors.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={trendingTokens}
          renderItem={renderTrendingToken}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.trendingList}
        />
      </View>

      {/* Posts Feed */}
      <View style={styles.feedContainer}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Feed</Text>
        <FlatList
          data={posts}
          renderItem={renderPost}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.feedList}
        />
      </View>
      <Button title="Go to Trade Events" onPress={() => navigation.navigate('TradeEvents')} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    fontFamily: 'ProximaNova-Bold',
  },
  notificationButton: {
    padding: 8,
  },
  storiesContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    paddingHorizontal: 16,
    fontFamily: 'ProximaNova-Bold',
  },
  storiesList: {
    paddingHorizontal: 16,
  },
  storyItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  storyGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  storyAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  storyCreatorName: {
    fontSize: 12,
    textAlign: 'center',
    color: '#CCCCCC',
    fontFamily: 'ProximaNova-Regular',
  },
  trendingContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    fontFamily: 'ProximaNova-Regular',
  },
  trendingList: {
    paddingHorizontal: 16,
  },
  trendingTokenItem: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    minWidth: 120,
  },
  tokenInfo: {
    marginBottom: 8,
  },
  tokenSymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'ProximaNova-Bold',
  },
  tokenName: {
    fontSize: 12,
    color: '#CCCCCC',
    fontFamily: 'ProximaNova-Regular',
  },
  tokenPriceInfo: {
    alignItems: 'flex-end',
  },
  tokenPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'ProximaNova-Bold',
  },
  tokenChange: {
    fontSize: 12,
    fontFamily: 'ProximaNova-Regular',
  },
  feedContainer: {
    marginBottom: 24,
  },
  feedList: {
    paddingHorizontal: 16,
  },
  postContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  postAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  postHeaderInfo: {
    flex: 1,
  },
  postCreatorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'ProximaNova-Bold',
  },
  postCreatorHandle: {
    fontSize: 14,
    color: '#CCCCCC',
    fontFamily: 'ProximaNova-Regular',
  },
  postTimestamp: {
    fontSize: 12,
    color: '#888888',
    fontFamily: 'ProximaNova-Regular',
  },
  postContent: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 24,
    marginBottom: 12,
    fontFamily: 'ProximaNova-Regular',
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 12,
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  postActionText: {
    fontSize: 14,
    color: '#CCCCCC',
    marginLeft: 4,
    fontFamily: 'ProximaNova-Regular',
  },
}); 