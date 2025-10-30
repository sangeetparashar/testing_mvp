import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export const PostDetailScreen = ({ navigation }: any) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post Details</Text>
        <TouchableOpacity>
          <Ionicons name="share-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.postHeader}>
          <View style={styles.authorInfo}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={24} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.authorName}>John Doe</Text>
              <Text style={styles.postTime}>2 hours ago</Text>
            </View>
          </View>
          <TouchableOpacity>
            <Ionicons name="ellipsis-horizontal" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.postContent}>
          <Text style={styles.postText}>
            Just executed a SOL trade! The momentum is building and I'm seeing strong support at $95. 
            This could be the breakout we've been waiting for. 🚀
          </Text>
          
          <View style={styles.tradeInfo}>
            <View style={styles.tradeCard}>
              <Text style={styles.tradeSymbol}>SOL</Text>
              <Text style={styles.tradeAction}>BUY</Text>
              <Text style={styles.tradePrice}>$98.45</Text>
              <Text style={styles.tradeChange}>+12.5%</Text>
            </View>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="heart-outline" size={20} color="#FFFFFF" />
            <Text style={styles.actionText}>Like</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={20} color="#FFFFFF" />
            <Text style={styles.actionText}>Comment</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share-outline" size={20} color="#FFFFFF" />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.comments}>
          <Text style={styles.commentsTitle}>Comments (3)</Text>
          
          <View style={styles.comment}>
            <View style={styles.commentAvatar}>
              <Ionicons name="person" size={16} color="#FFFFFF" />
            </View>
            <View style={styles.commentContent}>
              <Text style={styles.commentAuthor}>Alice</Text>
              <Text style={styles.commentText}>Great analysis! I'm also bullish on SOL</Text>
              <Text style={styles.commentTime}>1 hour ago</Text>
            </View>
          </View>

          <View style={styles.comment}>
            <View style={styles.commentAvatar}>
              <Ionicons name="person" size={16} color="#FFFFFF" />
            </View>
            <View style={styles.commentContent}>
              <Text style={styles.commentAuthor}>Bob</Text>
              <Text style={styles.commentText}>What's your target price?</Text>
              <Text style={styles.commentTime}>30 min ago</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  content: {
    paddingHorizontal: 20,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  postTime: {
    fontSize: 12,
    color: '#CCCCCC',
  },
  postContent: {
    marginBottom: 20,
  },
  postText: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 24,
    marginBottom: 15,
  },
  tradeInfo: {
    marginBottom: 20,
  },
  tradeCard: {
    backgroundColor: '#1A1A1A',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  tradeSymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  tradeAction: {
    fontSize: 14,
    color: '#00FF3B',
    marginTop: 5,
  },
  tradePrice: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 5,
  },
  tradeChange: {
    fontSize: 14,
    color: '#00FF3B',
    marginTop: 5,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#333333',
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginLeft: 5,
  },
  comments: {
    marginBottom: 20,
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  comment: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  commentAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  commentContent: {
    flex: 1,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  commentText: {
    fontSize: 14,
    color: '#CCCCCC',
    marginTop: 2,
  },
  commentTime: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
}); 