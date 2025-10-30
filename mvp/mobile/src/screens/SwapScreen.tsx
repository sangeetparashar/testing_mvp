import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { useTheme } from '../providers/ThemeProvider';
import { Ionicons } from '@expo/vector-icons';

interface Token {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  balance: number;
  icon: string;
}

export const SwapScreen: React.FC = () => {
  const { colors, spacing, typography } = useTheme();
  const [fromToken, setFromToken] = useState<Token | null>(null);
  const [toToken, setToToken] = useState<Token | null>(null);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [slippage, setSlippage] = useState(0.5);

  // Mock data - replace with API calls
  const availableTokens: Token[] = [
    {
      symbol: 'SOL',
      name: 'Solana',
      price: 98.45,
      change24h: 2.3,
      balance: 1.5,
      icon: '💎',
    },
    {
      symbol: 'ALEX',
      name: 'Alex Chen Token',
      price: 0.85,
      change24h: 12.5,
      balance: 1000,
      icon: '🎯',
    },
    {
      symbol: 'SARAH',
      name: 'Sarah Kim Token',
      price: 1.23,
      change24h: -2.1,
      balance: 500,
      icon: '🌟',
    },
    {
      symbol: 'MIKE',
      name: 'Mike Johnson Token',
      price: 0.67,
      change24h: 8.7,
      balance: 750,
      icon: '🚀',
    },
  ];

  const handleTokenSelect = (token: Token, isFrom: boolean) => {
    if (isFrom) {
      setFromToken(token);
      setFromAmount('');
      setToAmount('');
    } else {
      setToToken(token);
      setToAmount('');
    }
  };

  const calculateSwapAmount = () => {
    if (!fromToken || !toToken || !fromAmount) return;

    // Simple calculation - replace with actual DEX price calculation
    const rate = toToken.price / fromToken.price;
    const calculatedAmount = parseFloat(fromAmount) * rate;
    setToAmount(calculatedAmount.toFixed(6));
  };

  const handleSwap = () => {
    if (!fromToken || !toToken || !fromAmount || !toAmount) {
      Alert.alert('Error', 'Please select tokens and enter amounts');
      return;
    }

    Alert.alert(
      'Confirm Swap',
      `Swap ${fromAmount} ${fromToken.symbol} for ${toAmount} ${toToken.symbol}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: executeSwap },
      ]
    );
  };

  const executeSwap = () => {
    // TODO: Execute swap transaction
    Alert.alert('Success', 'Swap executed successfully!');
    setFromAmount('');
    setToAmount('');
  };

  const renderTokenSelector = (title: string, token: Token | null, isFrom: boolean) => (
    <View style={styles.tokenSelector}>
      <Text style={[styles.tokenSelectorTitle, { color: colors.text }]}>{title}</Text>
      <TouchableOpacity
        style={[styles.tokenSelectorButton, { backgroundColor: colors.surface }]}
        onPress={() => {/* TODO: Open token selector modal */}}
      >
        {token ? (
          <View style={styles.selectedToken}>
            <Text style={styles.tokenIcon}>{token.icon}</Text>
            <View style={styles.tokenInfo}>
              <Text style={[styles.tokenSymbol, { color: colors.text }]}>{token.symbol}</Text>
              <Text style={[styles.tokenName, { color: colors.textSecondary }]}>{token.name}</Text>
            </View>
            <Text style={[styles.tokenBalance, { color: colors.textSecondary }]}>
              Balance: {token.balance.toFixed(2)}
            </Text>
          </View>
        ) : (
          <View style={styles.selectToken}>
            <Ionicons name="add-circle-outline" size={24} color={colors.textSecondary} />
            <Text style={[styles.selectTokenText, { color: colors.textSecondary }]}>
              Select Token
            </Text>
          </View>
        )}
        <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  const renderAmountInput = (
    title: string,
    amount: string,
    setAmount: (value: string) => void,
    token: Token | null
  ) => (
    <View style={styles.amountInput}>
      <Text style={[styles.amountInputTitle, { color: colors.text }]}>{title}</Text>
      <View style={[styles.amountInputContainer, { backgroundColor: colors.surface }]}>
        <TextInput
          style={[styles.amountInputField, { color: colors.text }]}
          value={amount}
          onChangeText={setAmount}
          placeholder="0.0"
          placeholderTextColor={colors.textTertiary}
          keyboardType="numeric"
          onBlur={calculateSwapAmount}
        />
        {token && (
          <Text style={[styles.tokenPrice, { color: colors.textSecondary }]}>
            ≈ ${(parseFloat(amount) * token.price).toFixed(2)}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Swap</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Ionicons name="settings-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Swap Card */}
      <View style={[styles.swapCard, { backgroundColor: colors.surface }]}>
        {/* From Token */}
        {renderTokenSelector('From', fromToken, true)}
        {renderAmountInput('You Pay', fromAmount, setFromAmount, fromToken)}

        {/* Swap Button */}
        <TouchableOpacity style={styles.swapButton} onPress={() => {
          const temp = fromToken;
          setFromToken(toToken);
          setToToken(temp);
          setFromAmount(toAmount);
          setToAmount(fromAmount);
        }}>
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            style={styles.swapButtonGradient}
          >
            <Ionicons name="swap-vertical" size={20} color="#000000" />
          </LinearGradient>
        </TouchableOpacity>

        {/* To Token */}
        {renderTokenSelector('To', toToken, false)}
        {renderAmountInput('You Receive', toAmount, setToAmount, toToken)}

        {/* Swap Details */}
        {fromToken && toToken && fromAmount && toAmount && (
          <View style={styles.swapDetails}>
            <View style={styles.swapDetailRow}>
              <Text style={[styles.swapDetailLabel, { color: colors.textSecondary }]}>
                Rate
              </Text>
              <Text style={[styles.swapDetailValue, { color: colors.text }]}>
                1 {fromToken.symbol} = {(toToken.price / fromToken.price).toFixed(6)} {toToken.symbol}
              </Text>
            </View>
            <View style={styles.swapDetailRow}>
              <Text style={[styles.swapDetailLabel, { color: colors.textSecondary }]}>
                Slippage
              </Text>
              <Text style={[styles.swapDetailValue, { color: colors.text }]}>
                {slippage}%
              </Text>
            </View>
            <View style={styles.swapDetailRow}>
              <Text style={[styles.swapDetailLabel, { color: colors.textSecondary }]}>
                Network Fee
              </Text>
              <Text style={[styles.swapDetailValue, { color: colors.text }]}>
                ~$0.01
              </Text>
            </View>
          </View>
        )}

        {/* Swap Button */}
        <TouchableOpacity
          style={[
            styles.executeSwapButton,
            (!fromToken || !toToken || !fromAmount || !toAmount) && styles.executeSwapButtonDisabled
          ]}
          onPress={handleSwap}
          disabled={!fromToken || !toToken || !fromAmount || !toAmount}
        >
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            style={styles.executeSwapButtonGradient}
          >
            <Text style={styles.executeSwapButtonText}>
              {!fromToken || !toToken ? 'Select Tokens' : 'Swap'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Recent Swaps */}
      <View style={styles.recentSwaps}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Swaps</Text>
        <View style={[styles.recentSwapItem, { backgroundColor: colors.surface }]}>
          <View style={styles.recentSwapInfo}>
            <Text style={[styles.recentSwapTokens, { color: colors.text }]}>
              SOL → ALEX
            </Text>
            <Text style={[styles.recentSwapAmount, { color: colors.textSecondary }]}>
              0.5 SOL for 58.8 ALEX
            </Text>
            <Text style={[styles.recentSwapTime, { color: colors.textTertiary }]}>
              2 minutes ago
            </Text>
          </View>
          <View style={styles.recentSwapStatus}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
          </View>
        </View>
      </View>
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
  settingsButton: {
    padding: 8,
  },
  swapCard: {
    margin: 16,
    borderRadius: 16,
    padding: 20,
  },
  tokenSelector: {
    marginBottom: 16,
  },
  tokenSelectorTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'ProximaNova-Bold',
  },
  tokenSelectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333333',
  },
  selectedToken: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  tokenIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  tokenInfo: {
    flex: 1,
  },
  tokenSymbol: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'ProximaNova-Bold',
  },
  tokenName: {
    fontSize: 14,
    fontFamily: 'ProximaNova-Regular',
  },
  tokenBalance: {
    fontSize: 12,
    fontFamily: 'ProximaNova-Regular',
  },
  selectToken: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectTokenText: {
    fontSize: 16,
    marginLeft: 8,
    fontFamily: 'ProximaNova-Regular',
  },
  amountInput: {
    marginBottom: 16,
  },
  amountInputTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'ProximaNova-Bold',
  },
  amountInputContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333333',
  },
  amountInputField: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'ProximaNova-Bold',
  },
  tokenPrice: {
    fontSize: 14,
    marginTop: 4,
    fontFamily: 'ProximaNova-Regular',
  },
  swapButton: {
    alignSelf: 'center',
    marginVertical: 16,
  },
  swapButtonGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapDetails: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
  },
  swapDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  swapDetailLabel: {
    fontSize: 14,
    fontFamily: 'ProximaNova-Regular',
  },
  swapDetailValue: {
    fontSize: 14,
    fontFamily: 'ProximaNova-Regular',
  },
  executeSwapButton: {
    marginTop: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  executeSwapButtonDisabled: {
    opacity: 0.5,
  },
  executeSwapButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  executeSwapButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    fontFamily: 'ProximaNova-Bold',
  },
  recentSwaps: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    fontFamily: 'ProximaNova-Bold',
  },
  recentSwapItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  recentSwapInfo: {
    flex: 1,
  },
  recentSwapTokens: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'ProximaNova-Bold',
  },
  recentSwapAmount: {
    fontSize: 14,
    fontFamily: 'ProximaNova-Regular',
  },
  recentSwapTime: {
    fontSize: 12,
    fontFamily: 'ProximaNova-Regular',
  },
  recentSwapStatus: {
    marginLeft: 16,
  },
}); 