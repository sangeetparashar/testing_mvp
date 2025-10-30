import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export const StoriesScreen = ({ navigation }: any) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Stories</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.storiesGrid}>
          <TouchableOpacity style={styles.storyItem}>
            <View style={styles.storyAvatar}>
              <Ionicons name="person" size={30} color="#FFFFFF" />
            </View>
            <Text style={styles.storyAuthor}>John Doe</Text>
            <Text style={styles.storyTime}>2h ago</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.storyItem}>
            <View style={styles.storyAvatar}>
              <Ionicons name="person" size={30} color="#FFFFFF" />
            </View>
            <Text style={styles.storyAuthor}>Alice Smith</Text>
            <Text style={styles.storyTime}>4h ago</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.storyItem}>
            <View style={styles.storyAvatar}>
              <Ionicons name="person" size={30} color="#FFFFFF" />
            </View>
            <Text style={styles.storyAuthor}>Bob Johnson</Text>
            <Text style={styles.storyTime}>6h ago</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.storyItem}>
            <View style={styles.storyAvatar}>
              <Ionicons name="person" size={30} color="#FFFFFF" />
            </View>
            <Text style={styles.storyAuthor}>Carol Davis</Text>
            <Text style={styles.storyTime}>8h ago</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.recentActivity}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          
          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <Ionicons name="trending-up" size={20} color="#00FF3B" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>SOL price hit $100</Text>
              <Text style={styles.activityTime}>1 hour ago</Text>
            </View>
          </View>

          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <Ionicons name="swap-horizontal" size={20} color="#00FF3B" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>Large SOL trade executed</Text>
              <Text style={styles.activityTime}>2 hours ago</Text>
            </View>
          </View>

          <View style={styles.activityItem}>
            <View style={styles.activityIcon}>
              <Ionicons name="chatbubble" size={20} color="#00FF3B" />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityText}>New trading post from @johndoe</Text>
              <Text style={styles.activityTime}>3 hours ago</Text>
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
  storiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  storyItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 20,
  },
  storyAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  storyAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  storyTime: {
    fontSize: 12,
    color: '#CCCCCC',
    textAlign: 'center',
  },
  recentActivity: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  activityTime: {
    fontSize: 12,
    color: '#CCCCCC',
    marginTop: 2,
  },
}); 