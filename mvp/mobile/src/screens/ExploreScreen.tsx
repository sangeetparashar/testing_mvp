import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
  Button,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { useTheme } from '../providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';

type ExploreScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

interface Creator {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  followers: number;
  tokenSymbol: string;
  tokenPrice: number;
  tokenChange: number;
  isVerified: boolean;
}

interface TrendingPost {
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

export const ExploreScreen: React.FC = () => {
  const navigation = useNavigation<ExploreScreenNavigationProp>();
  const { colors, spacing, typography } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [content, setContent] = useState('');

  // Mock data
  const creators: Creator[] = [
    {
      id: '1',
      name: 'Alex Chen',
      handle: '@alexchen',
      avatar: 'https://via.placeholder.com/60',
      bio: 'Tech entrepreneur and content creator',
      followers: 1247,
      tokenSymbol: 'ALEX',
      tokenPrice: 0.85,
      tokenChange: 12.5,
      isVerified: true,
    },
    {
      id: '2',
      name: 'Sarah Kim',
      handle: '@sarahkim',
      avatar: 'https://via.placeholder.com/60',
      bio: 'Lifestyle influencer and fitness expert',
      followers: 892,
      tokenSymbol: 'SARAH',
      tokenPrice: 1.23,
      tokenChange: -2.1,
      isVerified: true,
    },
    {
      id: '3',
      name: 'Mike Johnson',
      handle: '@mikejohnson',
      avatar: 'https://via.placeholder.com/60',
      bio: 'Gaming streamer and esports commentator',
      followers: 2156,
      tokenSymbol: 'MIKE',
      tokenPrice: 0.67,
      tokenChange: 8.7,
      isVerified: false,
    },
    {
      id: '4',
      name: 'Emma Wilson',
      handle: '@emmawilson',
      avatar: 'https://via.placeholder.com/60',
      bio: 'Art and design creator',
      followers: 567,
      tokenSymbol: 'EMMA',
      tokenPrice: 0.94,
      tokenChange: 15.3,
      isVerified: false,
    },
  ];

  const trendingPosts: TrendingPost[] = [
    {
      id: '1',
      creatorId: '1',
      creatorName: 'Alex Chen',
      creatorHandle: '@alexchen',
      creatorAvatar: 'https://via.placeholder.com/40',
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
      creatorAvatar: 'https://via.placeholder.com/40',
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

  const categories = [
    { key: 'all', label: 'All' },
    { key: 'tech', label: 'Tech' },
    { key: 'lifestyle', label: 'Lifestyle' },
    { key: 'gaming', label: 'Gaming' },
    { key: 'art', label: 'Art' },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch fresh data
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderCategoryButton = (category: { key: string; label: string }) => (
    <TouchableOpacity
      key={category.key}
      style={[
        styles.categoryButton,
        {
          backgroundColor: selectedCategory === category.key ? colors.primary : colors.surface,
        },
      ]}
      onPress={() => setSelectedCategory(category.key)}
    >
      <Text
        style={[
          styles.categoryButtonText,
          {
            color: selectedCategory === category.key ? '#000000' : colors.text,
          },
        ]}
      >
        {category.label}
      </Text>
    </TouchableOpacity>
  );

  const renderCreator = ({ item }: { item: Creator }) => (
    <TouchableOpacity
      style={[styles.creatorCard, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('CreatorProfile', { creatorId: item.id })}
    >
      <View style={styles.creatorHeader}>
        <Image source={{ uri: item.avatar }} style={styles.creatorAvatar} />
        <View style={styles.creatorInfo}>
          <View style={styles.creatorNameRow}>
            <Text style={[styles.creatorName, { color: colors.text }]}>
              {item.name}
            </Text>
            {item.isVerified && (
              <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            )}
          </View>
          <Text style={[styles.creatorHandle, { color: colors.textSecondary }]}>
            {item.handle}
          </Text>
          <Text style={[styles.creatorBio, { color: colors.textSecondary }]}>
            {item.bio}
          </Text>
        </View>
      </View>

      <View style={styles.creatorStats}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {item.followers.toLocaleString()}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Followers
          </Text>
        </View>
        <View style={styles.tokenInfo}>
          <Text style={[styles.tokenSymbol, { color: colors.primary }]}>
            {item.tokenSymbol}
          </Text>
          <Text style={[styles.tokenPrice, { color: colors.text }]}>
            ${item.tokenPrice.toFixed(2)}
          </Text>
          <Text
            style={[
              styles.tokenChange,
              { color: item.tokenChange > 0 ? colors.success : colors.error },
            ]}
          >
            {item.tokenChange > 0 ? '+' : ''}{item.tokenChange.toFixed(1)}%
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.followButton, { backgroundColor: colors.primary }]}
        onPress={() => {/* TODO: Follow creator */}}
      >
        <Text style={styles.followButtonText}>Follow</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderTrendingPost = ({ item }: { item: TrendingPost }) => (
    <TouchableOpacity
      style={[styles.postCard, { backgroundColor: colors.surface }]}
      onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
    >
      <View style={styles.postHeader}>
        <Image source={{ uri: item.creatorAvatar }} style={styles.postAvatar} />
        <View style={styles.postHeaderInfo}>
          <Text style={[styles.postCreatorName, { color: colors.text }]}>
            {item.creatorName}
          </Text>
          <Text style={[styles.postCreatorHandle, { color: colors.textSecondary }]}>
            {item.creatorHandle}
          </Text>
          <Text style={[styles.postTimestamp, { color: colors.textSecondary }]}>
            {item.timestamp}
          </Text>
        </View>
        {item.tokenSymbol && (
          <View style={styles.postTokenInfo}>
            <Text style={[styles.postTokenSymbol, { color: colors.primary }]}>
              {item.tokenSymbol}
            </Text>
            <Text style={[styles.postTokenPrice, { color: colors.text }]}>
              ${item.tokenPrice?.toFixed(2)}
            </Text>
            <Text
              style={[
                styles.postTokenChange,
                { color: item.tokenChange && item.tokenChange > 0 ? colors.success : colors.error },
              ]}
            >
              {item.tokenChange && item.tokenChange > 0 ? '+' : ''}{item.tokenChange?.toFixed(1)}%
            </Text>
          </View>
        )}
      </View>

      <Text style={[styles.postContent, { color: colors.text }]}>
        {item.content}
      </Text>

      {item.imageUrl && (
        <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
      )}

      <View style={styles.postActions}>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="heart-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.postActionText, { color: colors.textSecondary }]}>
            {item.likes}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.postActionText, { color: colors.textSecondary }]}>
            {item.comments}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.postAction}>
          <Ionicons name="share-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.postActionText, { color: colors.textSecondary }]}>
            {item.shares}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Explore</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {categories.map(renderCategoryButton)}
      </ScrollView>

      {/* Content */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Trending Creators */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Trending Creators
          </Text>
          <FlatList
            data={creators}
            renderItem={renderCreator}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.creatorsList}
          />
        </View>

        {/* Trending Posts */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Trending Posts
          </Text>
          {trendingPosts.map(renderTrendingPost)}
        </View>
      </ScrollView>

      {/* Create Post Button */}
      <TouchableOpacity
        style={[styles.createPostButton, { backgroundColor: colors.primary }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add-circle-outline" size={32} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Create Post Modal */}
      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Create Post (Demo)</Text>
          <TextInput
            style={styles.input}
            placeholder="What's on your mind?"
            value={content}
            onChangeText={setContent}
          />
          <Button title="Post" onPress={() => {
            if (!content.trim()) {
              Alert.alert('Error', 'Post content cannot be empty.');
              return;
            }
            if (content.length > 280) {
              Alert.alert('Error', 'Post content must be 280 characters or less.');
              return;
            }
            setModalVisible(false);
            setContent('');
            Alert.alert('Success', 'Post created (demo).');
          }} />
          <Button title="Cancel" onPress={() => setModalVisible(false)} />
        </View>
      </Modal>
    </View>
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  searchButton: {
    padding: 8,
  },
  categoriesContainer: {
    marginBottom: 20,
  },
  categoriesContent: {
    paddingHorizontal: 20,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  creatorsList: {
    paddingHorizontal: 20,
  },
  creatorCard: {
    width: 280,
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
  },
  creatorHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  creatorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  creatorInfo: {
    flex: 1,
  },
  creatorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  creatorName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 4,
  },
  creatorHandle: {
    fontSize: 14,
    marginBottom: 4,
  },
  creatorBio: {
    fontSize: 12,
    lineHeight: 16,
  },
  creatorStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
  },
  tokenInfo: {
    alignItems: 'flex-end',
  },
  tokenSymbol: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tokenPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tokenChange: {
    fontSize: 12,
    fontWeight: '600',
  },
  followButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
  },
  followButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
  },
  postCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
  },
  postHeader: {
    flexDirection: 'row',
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
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  postCreatorHandle: {
    fontSize: 12,
    marginBottom: 2,
  },
  postTimestamp: {
    fontSize: 12,
  },
  postTokenInfo: {
    alignItems: 'flex-end',
  },
  postTokenSymbol: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  postTokenPrice: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  postTokenChange: {
    fontSize: 10,
    fontWeight: '600',
  },
  postContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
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
  },
  postActionText: {
    fontSize: 12,
    marginLeft: 4,
  },
  createPostButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  input: { width: '80%', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, marginBottom: 16 },
}); 