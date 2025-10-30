import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export const CreatorProfileScreen = ({ navigation }: any) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Creator Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={60} color="#FFFFFF" />
          </View>
          <Text style={styles.name}>John Doe</Text>
          <Text style={styles.handle}>@johndoe</Text>
          <Text style={styles.bio}>Crypto trader and content creator</Text>
        </View>

        <View style={styles.statsSection}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>1.2K</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>89%</Text>
            <Text style={styles.statLabel}>Win Rate</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>$45K</Text>
            <Text style={styles.statLabel}>Portfolio</Text>
          </View>
        </View>

        <View style={styles.recentTrades}>
          <Text style={styles.sectionTitle}>Recent Trades</Text>
          <View style={styles.trade}>
            <View style={styles.tradeInfo}>
              <Text style={styles.tradeSymbol}>SOL</Text>
              <Text style={styles.tradeType}>BUY</Text>
            </View>
            <Text style={styles.tradePrice}>$98.45</Text>
            <Text style={styles.tradeChange}>+12.5%</Text>
          </View>
          <View style={styles.trade}>
            <View style={styles.tradeInfo}>
              <Text style={styles.tradeSymbol}>BTC</Text>
              <Text style={styles.tradeType}>SELL</Text>
            </View>
            <Text style={styles.tradePrice}>$43,250</Text>
            <Text style={styles.tradeChange}>-2.1%</Text>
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
  profileSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  handle: {
    fontSize: 16,
    color: '#00FF3B',
    marginBottom: 10,
  },
  bio: {
    fontSize: 14,
    color: '#CCCCCC',
    textAlign: 'center',
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 30,
  },
  stat: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: '#CCCCCC',
    marginTop: 5,
  },
  recentTrades: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  trade: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  tradeInfo: {
    flex: 1,
  },
  tradeSymbol: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  tradeType: {
    fontSize: 12,
    color: '#00FF3B',
  },
  tradePrice: {
    fontSize: 16,
    color: '#FFFFFF',
    marginRight: 15,
  },
  tradeChange: {
    fontSize: 14,
    color: '#00FF3B',
  },
}); 