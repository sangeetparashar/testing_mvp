import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { useTheme } from '../providers/ThemeProvider';

const { width, height } = Dimensions.get('window');

type HeroScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Hero'>;

export const HeroScreen: React.FC = () => {
  const navigation = useNavigation<HeroScreenNavigationProp>();
  const { colors } = useTheme();

  const handleGetStarted = () => {
    navigation.navigate('SignUp');
  };

  const handleLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#000000', '#1a1a1a', '#000000']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>MOMENTO</Text>
          <Text style={styles.tagline}>Trade Creator Tokens</Text>
        </View>

        {/* Hero Content */}
        <View style={styles.heroContent}>
          <View style={styles.heroImageContainer}>
            <Image
              source={require('../../assets/images/hero-phone.png')}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>
              The Future of{'\n'}Creator Economy
            </Text>
            <Text style={styles.heroSubtitle}>
              Mint, trade, and invest in your favorite creators' tokens on Solana
            </Text>
          </View>

          {/* Features */}
          <View style={styles.features}>
            <View style={styles.feature}>
              <View style={styles.featureIcon}>
                <Text style={styles.featureIconText}>🎯</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>100M Token Supply</Text>
                <Text style={styles.featureDescription}>
                  Every creator gets 100 million tokens to distribute
                </Text>
              </View>
            </View>

            <View style={styles.feature}>
              <View style={styles.featureIcon}>
                <Text style={styles.featureIconText}>⚡</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Instant Trading</Text>
                <Text style={styles.featureDescription}>
                  Trade creator tokens instantly with our DEX
                </Text>
              </View>
            </View>

            <View style={styles.feature}>
              <View style={styles.featureIcon}>
                <Text style={styles.featureIconText}>🔒</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>Secure & Fast</Text>
                <Text style={styles.featureDescription}>
                  Built on Solana for speed and security
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* CTA Buttons */}
        <View style={styles.ctaContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleGetStarted}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#00FF3B', '#00CC2E']}
              style={styles.primaryButtonGradient}
            >
              <Text style={styles.primaryButtonText}>Get Started</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleLogin}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>Already have an account?</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </LinearGradient>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  gradient: {
    flex: 1,
    minHeight: height,
  },
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40,
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00FF3B',
    fontFamily: 'Gruppo-Regular',
  },
  tagline: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 8,
    fontFamily: 'ProximaNova-Light',
  },
  heroContent: {
    flex: 1,
    paddingHorizontal: 24,
  },
  heroImageContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  heroImage: {
    width: width * 0.8,
    height: height * 0.4,
  },
  heroText: {
    marginBottom: 40,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: 'ProximaNova-Bold',
    lineHeight: 38,
  },
  heroSubtitle: {
    fontSize: 18,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 24,
    fontFamily: 'ProximaNova-Regular',
  },
  features: {
    marginBottom: 40,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 255, 59, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureIconText: {
    fontSize: 24,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    fontFamily: 'ProximaNova-Bold',
  },
  featureDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
    fontFamily: 'ProximaNova-Regular',
  },
  ctaContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  primaryButton: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  primaryButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    fontFamily: 'ProximaNova-Bold',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  secondaryButtonText: {
    fontSize: 16,
    color: '#00FF3B',
    fontFamily: 'ProximaNova-Regular',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'center',
    lineHeight: 16,
    fontFamily: 'ProximaNova-Light',
  },
}); 