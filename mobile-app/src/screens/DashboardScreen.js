import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl
} from 'react-native';
import { useApp } from '../context/AppContext';
import { getDetectionHistory } from '../services/api';

const featureCards = [
  { id: 'scan', title: 'Scan Crop', emoji: '📸', description: 'Detect diseases with AI', color: '#16A34A', screen: 'DiseaseDetection' },
  { id: 'shops', title: 'Nearby Shops', emoji: '🏪', description: 'Find agrochemical dealers', color: '#2563EB', screen: 'ShopFinder' },
  { id: 'knowledge', title: 'Knowledge Base', emoji: '📚', description: 'Farming tips & guides', color: '#D97706', screen: 'Knowledge' },
  { id: 'profile', title: 'My Profile', emoji: '👤', description: 'History & settings', color: '#7C3AED', screen: 'Profile' }
];

const DashboardScreen = ({ navigation }) => {
  const { user, detectionHistory, setDetectionHistory } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = async () => {
    try {
      const data = await getDetectionHistory();
      setDetectionHistory(data);
    } catch (err) {
      // Silently fail — user may be in demo mode or backend not connected
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const recentScans = detectionHistory.slice(0, 3);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#16A34A']} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerGradient}>
          <Text style={styles.greeting}>Hi {user?.full_name || 'Farmer'} 👋</Text>
          <Text style={styles.subtitle}>What would you like to do today?</Text>
        </View>
      </View>

      {/* Feature Cards Grid */}
      <View style={styles.cardsGrid}>
        {featureCards.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={[styles.featureCard, { borderLeftColor: card.color }]}
            onPress={() => navigation.navigate(card.screen)}
            activeOpacity={0.7}
          >
            <Text style={styles.cardEmoji}>{card.emoji}</Text>
            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardDescription}>{card.description}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Quick Scan Banner */}
      <TouchableOpacity
        style={styles.scanBanner}
        onPress={() => navigation.navigate('DiseaseDetection')}
        activeOpacity={0.8}
      >
        <View style={styles.scanBannerContent}>
          <Text style={styles.scanBannerEmoji}>🌿</Text>
          <View style={styles.scanBannerText}>
            <Text style={styles.scanBannerTitle}>Quick Crop Scan</Text>
            <Text style={styles.scanBannerSub}>Take a photo to detect diseases instantly</Text>
          </View>
          <Text style={styles.scanBannerArrow}>→</Text>
        </View>
      </TouchableOpacity>

      {/* Recent Scans */}
      {recentScans.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent Scans</Text>
          {recentScans.map((scan) => (
            <View key={scan.id} style={styles.scanItem}>
              <View style={[styles.scanDot, { backgroundColor: scan.confidence > 0.7 ? '#EF4444' : '#F59E0B' }]} />
              <View style={styles.scanInfo}>
                <Text style={styles.scanDisease}>{scan.disease_name || 'Unknown'}</Text>
                <Text style={styles.scanMeta}>
                  {scan.crop_type || 'Crop'} • {Math.round((scan.confidence || 0) * 100)}% confidence
                </Text>
              </View>
              <Text style={styles.scanDate}>
                {new Date(scan.created_at).toLocaleDateString('en-ZW', { day: 'numeric', month: 'short' })}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Stats Section */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{detectionHistory.length}</Text>
          <Text style={styles.statLabel}>Total Scans</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {[...new Set(detectionHistory.map(d => d.crop_type).filter(Boolean))].length}
          </Text>
          <Text style={styles.statLabel}>Crops Tracked</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>
            {[...new Set(detectionHistory.map(d => d.disease_name).filter(Boolean))].length}
          </Text>
          <Text style={styles.statLabel}>Diseases Found</Text>
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  header: {
    backgroundColor: '#166534',
    paddingTop: 16,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  headerGradient: {},
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4
  },
  subtitle: {
    fontSize: 15,
    color: '#BBF7D0',
    fontWeight: '400'
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: -16,
    justifyContent: 'space-between'
  },
  featureCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2
  },
  cardEmoji: {
    fontSize: 28,
    marginBottom: 8
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 2
  },
  cardDescription: {
    fontSize: 12,
    color: '#6B7280'
  },
  scanBanner: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 16,
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0'
  },
  scanBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16
  },
  scanBannerEmoji: {
    fontSize: 32,
    marginRight: 12
  },
  scanBannerText: {
    flex: 1
  },
  scanBannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#14532D'
  },
  scanBannerSub: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 2
  },
  scanBannerArrow: {
    fontSize: 24,
    color: '#16A34A',
    fontWeight: '700'
  },
  recentSection: {
    paddingHorizontal: 16,
    marginBottom: 16
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12
  },
  scanItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1
  },
  scanDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12
  },
  scanInfo: {
    flex: 1
  },
  scanDisease: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827'
  },
  scanMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2
  },
  scanDate: {
    fontSize: 12,
    color: '#9CA3AF'
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    marginBottom: 16
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#16A34A'
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center'
  },
  bottomPadding: {
    height: 24
  }
});

export default DashboardScreen;
