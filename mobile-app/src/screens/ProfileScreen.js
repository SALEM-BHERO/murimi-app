import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useApp } from '../context/AppContext';
import { getProfile, getDetectionHistory } from '../services/api';
import { t } from '../utils/i18n';


const ProfileScreen = ({ navigation }) => {
  const { user, setUser, logout, detectionHistory, setDetectionHistory, language } = useApp();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const [profileData, historyData] = await Promise.all([
        getProfile(),
        getDetectionHistory()
      ]);
      if (profileData) setUser(prev => ({ ...prev, ...profileData }));
      if (historyData) setDetectionHistory(historyData);
    } catch (err) {
      // Silently fail — demo mode or backend not connected
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.replace('Auth');
          }
        }
      ]
    );
  };

  // Compute stats
  const totalScans = detectionHistory.length;
  const uniqueDiseases = [...new Set(detectionHistory.map(d => d.disease_name).filter(Boolean))];
  const uniqueCrops = [...new Set(detectionHistory.map(d => d.crop_type).filter(Boolean))];
  const mostCommonDisease = uniqueDiseases.length > 0
    ? detectionHistory.reduce((acc, d) => {
      if (d.disease_name) acc[d.disease_name] = (acc[d.disease_name] || 0) + 1;
      return acc;
    }, {})
    : {};
  const topDisease = Object.entries(mostCommonDisease).sort((a, b) => b[1] - a[1])[0];

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-ZW', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.full_name || 'F').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.full_name || t('farmer', language)}</Text>
        <Text style={styles.userPhone}>{user?.phone_number || '+263 XX XXX XXXX'}</Text>
        {user?.created_at && (
          <Text style={styles.userJoined}>{t('member_since', language)} {formatDate(user.created_at)}</Text>
        )}
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{totalScans}</Text>
          <Text style={styles.statLabel}>{t('total_scans', language)}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{uniqueDiseases.length}</Text>
          <Text style={styles.statLabel}>{t('diseases_found', language)}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{uniqueCrops.length}</Text>
          <Text style={styles.statLabel}>{t('crops_tracked', language)}</Text>
        </View>
      </View>

      {/* Most Common Disease */}
      {topDisease && (
        <View style={styles.insightCard}>
          <Text style={styles.insightTitle}>⚡ {t('most_common_issue', language)}</Text>
          <Text style={styles.insightValue}>{topDisease[0]}</Text>
          <Text style={styles.insightSub}>{t('detected_times', language, topDisease[1])}</Text>
        </View>
      )}

      {/* Detection History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>{t('detection_history', language)}</Text>
        {loading && <ActivityIndicator color="#2c5926" style={{ marginVertical: 16 }} />}

        {detectionHistory.length === 0 && !loading ? (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyEmoji}>📷</Text>
            <Text style={styles.emptyText}>{t('no_scans_yet', language)}</Text>
            <Text style={styles.emptySub}>{t('scan_first_crop', language)}</Text>
            <TouchableOpacity
              style={styles.scanNowButton}
              onPress={() => navigation.navigate('DiseaseDetection')}
            >
              <Text style={styles.scanNowText}>{t('scan_now', language)}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          detectionHistory.map((scan) => (
            <View key={scan.id} style={styles.historyItem}>
              <View style={[styles.historyDot, {
                backgroundColor: (scan.confidence || 0) > 0.7 ? '#EF4444' : '#F59E0B'
              }]} />
              <View style={styles.historyInfo}>
                <Text style={styles.historyDisease}>{scan.disease_name || 'Unknown'}</Text>
                <Text style={styles.historyMeta}>
                  {scan.crop_type || 'Unknown crop'} • {Math.round((scan.confidence || 0) * 100)}%
                </Text>
              </View>
              <Text style={styles.historyDate}>{formatDate(scan.created_at)}</Text>
            </View>
          ))
        )}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 {t('logout', language)}</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f6'
  },
  header: {
    backgroundColor: '#2c5926',
    paddingTop: 24,
    paddingBottom: 32,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    alignItems: 'center'
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)'
  },
  avatarText: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  userPhone: {
    fontSize: 14,
    color: '#DDD6FE',
    marginTop: 4
  },
  userJoined: {
    fontSize: 12,
    color: '#C4B5FD',
    marginTop: 4
  },
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: -16,
    gap: 8
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2c5926'
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center'
  },
  insightCard: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2c5926'
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c5926'
  },
  insightValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1a3616',
    marginTop: 4
  },
  insightSub: {
    fontSize: 13,
    color: '#2c5926',
    marginTop: 2
  },
  historySection: {
    paddingHorizontal: 16,
    marginTop: 24
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12
  },
  emptyHistory: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 16
  },
  emptyEmoji: {
    fontSize: 36,
    marginBottom: 8
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151'
  },
  emptySub: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
    marginBottom: 16
  },
  scanNowButton: {
    backgroundColor: '#2c5926',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12
  },
  scanNowText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12
  },
  historyInfo: {
    flex: 1
  },
  historyDisease: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827'
  },
  historyMeta: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2
  },
  historyDate: {
    fontSize: 12,
    color: '#9CA3AF'
  },
  logoutButton: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA'
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626'
  }
});

export default ProfileScreen;
