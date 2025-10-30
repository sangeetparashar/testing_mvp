import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

const mockTradeEvents = [
  { id: '1', market: 'SOL/USD', side: 'buy', amount: 10, price: 98.5, timestamp: '2024-07-23T12:00:00Z' },
  { id: '2', market: 'BTC/USD', side: 'sell', amount: 0.5, price: 43250, timestamp: '2024-07-23T12:01:00Z' },
  { id: '3', market: 'ETH/USD', side: 'buy', amount: 2, price: 2650, timestamp: '2024-07-23T12:02:00Z' },
];

const TradeEventsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent Trade Events</Text>
      <FlatList
        data={mockTradeEvents}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.eventRow}>
            <Text style={styles.market}>{item.market}</Text>
            <Text style={styles.side}>{item.side.toUpperCase()}</Text>
            <Text style={styles.amount}>{item.amount} @ ${item.price}</Text>
            <Text style={styles.timestamp}>{item.timestamp}</Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  eventRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 8,
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  market: { fontWeight: 'bold', width: 80 },
  side: { width: 60, textTransform: 'uppercase' },
  amount: { width: 120 },
  timestamp: { width: 120, fontSize: 12, color: '#888' },
});

export default TradeEventsScreen; 