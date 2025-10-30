import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { useTheme } from '../providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';

interface MarketToken {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  supply: number;
  rank: number;
  sparkline: number[];
}

export const MarketScreen: React.FC = () => {
  const { colors, spacing, typography } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  // Mock market data
  const marketTokens: MarketToken[] = [
    {
      id: '1',
      symbol: 'ALEX',
      name: 'Alex Chen Token',
      price: 0.85,
      change24h: 12.5,
      volume24h: 1250000,
      marketCap: 8500000,
      supply: 100000000,
      rank: 1,
      sparkline: [0.75, 0.78, 0.82, 0.79, 0.83, 0.87, 0.85],
    },
    {
      id: '2',
      symbol: 'SARAH',
      name: 'Sarah Kim Token',
      price: 1.23,
      change24h: -2.1,
      volume24h: 890000,
      marketCap: 12300000,
      supply: 100000000,
      rank: 2,
      sparkline: [1.25, 1.22, 1.28, 1.26, 1.24, 1.21, 1.23],
    },
    {
      id: '3',
      symbol: 'MIKE',
      name: 'Mike Johnson Token',
      price: 0.67,
      change24h: 8.7,
      volume24h: 567000,
      marketCap: 6700000,
      supply: 100000000,
      rank: 3,
      sparkline: [0.62, 0.65, 0.68, 0.66, 0.69, 0.71, 0.67],
    },
    {
      id: '4',
      symbol: 'EMMA',
      name: 'Emma Wilson Token',
      price: 0.94,
      change24h: 15.3,
      volume24h: 2340000,
      marketCap: 9400000,
      supply: 100000000,
      rank: 4,
      sparkline: [0.82, 0.85, 0.88, 0.91, 0.93, 0.96, 0.94],
    },
    {
      id: '5',
      symbol: 'DAVID',
      name: 'David Lee Token',
      price: 0.56,
      change24h: -5.2,
      volume24h: 445000,
      marketCap: 5600000,
      supply: 100000000,
      rank: 5,
      sparkline: [0.59, 0.57, 0.58, 0.56, 0.55, 0.54, 0.56],
    },
  ];

  const timeframes = [
    { key: '1h', label: '1H' },
    { key: '24h', label: '24H' },
    { key: '7d', label: '7D' },
    { key: '30d', label: '30D' },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch fresh market data
    setTimeout(() => setRefreshing(false), 1000);
  };

  const renderTimeframeButton = (timeframe: { key: string; label: string }) => (
    <TouchableOpacity
      key={timeframe.key}
      style={[
        styles.timeframeButton,
        {
          backgroundColor: selectedTimeframe === timeframe.key ? colors.primary : colors.surface,
        },
      ]}
      onPress={() => setSelectedTimeframe(timeframe.key)}
    >
      <Text
        style={[
          styles.timeframeButtonText,
          {
            color: selectedTimeframe === timeframe.key ? '#000000' : colors.text,
          },
        ]}
      >
        {timeframe.label}
      </Text>
    </TouchableOpacity>
  );

  const renderMarketToken = ({ item }: { item: MarketToken }) => (
    <TouchableOpacity style={[styles.tokenCard, { backgroundColor: colors.surface }]}>
      <View style={styles.tokenHeader}>
        <View style={styles.tokenInfo}>
          <Text style={[styles.tokenRank, { color: colors.textSecondary }]}>
            #{item.rank}
          </Text>
          <Text style={[styles.tokenSymbol, { color: colors.text }]}>
            {item.symbol}
          </Text>
          <Text style={[styles.tokenName, { color: colors.textSecondary }]}>
            {item.name}
          </Text>
        </View>
        <View style={styles.tokenPriceInfo}>
          <Text style={[styles.tokenPrice, { color: colors.text }]}>
            ${item.price.toFixed(2)}
          </Text>
          <Text
            style={[
              styles.tokenChange,
              { color: item.change24h > 0 ? colors.success : colors.error },
            ]}
          >
            {item.change24h > 0 ? '+' : ''}{item.change24h.toFixed(1)}%
          </Text>
        </View>
      </View>

      <View style={styles.tokenStats}>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Market Cap
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            ${(item.marketCap / 1000000).toFixed(1)}M
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Volume (24h)
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            ${(item.volume24h / 1000).toFixed(0)}K
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Supply
          </Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {item.supply.toLocaleString()}
          </Text>
        </View>
      </View>

      {/* Simple sparkline chart */}
      <View style={styles.sparklineContainer}>
        <View style={styles.sparkline}>
          {item.sparkline.map((value, index) => (
            <View
              key={index}
              style={[
                styles.sparklineBar,
                {
                  height: (value / Math.max(...item.sparkline)) * 20,
                  backgroundColor: colors.primary,
                },
              ]}
            />
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Market</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Timeframe Selector */}
      <View style={styles.timeframeContainer}>
        {timeframes.map(renderTimeframeButton)}
      </View>

      {/* Market Stats */}
      <View style={[styles.statsContainer, { backgroundColor: colors.surface }]}>
        <View style={styles.statCard}>
          <Text style={[styles.statCardLabel, { color: colors.textSecondary }]}>
            Total Market Cap
          </Text>
          <Text style={[styles.statCardValue, { color: colors.text }]}>
            $42.5M
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statCardLabel, { color: colors.textSecondary }]}>
            24h Volume
          </Text>
          <Text style={[styles.statCardValue, { color: colors.text }]}>
            $5.2M
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statCardLabel, { color: colors.textSecondary }]}>
            Active Tokens
          </Text>
          <Text style={[styles.statCardValue, { color: colors.text }]}>
            5
          </Text>
        </View>
      </View>

      {/* Market List */}
      <FlatList
        data={marketTokens}
        renderItem={renderMarketToken}
        keyExtractor={(item) => item.id}
        style={styles.tokenList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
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
  timeframeContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  timeframeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  timeframeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statCardLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  tokenList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tokenCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  tokenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tokenInfo: {
    flex: 1,
  },
  tokenRank: {
    fontSize: 12,
    marginBottom: 2,
  },
  tokenSymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tokenName: {
    fontSize: 14,
  },
  tokenPriceInfo: {
    alignItems: 'flex-end',
  },
  tokenPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  tokenChange: {
    fontSize: 14,
    fontWeight: '600',
  },
  tokenStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  sparklineContainer: {
    height: 30,
    justifyContent: 'center',
  },
  sparkline: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 20,
  },
  sparklineBar: {
    width: 3,
    marginHorizontal: 1,
    borderRadius: 1,
  },
}); 