import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image,
  StatusBar,
  Dimensions
} from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { getDetectionHistory } from '../services/api';
import { t } from '../utils/i18n';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
  const { user, detectionHistory, setDetectionHistory, language, changeLanguage } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'sn', name: 'Shona', flag: '🇿🇼' },
    { code: 'nd', name: 'Ndebele', flag: '🇿🇼' }
  ];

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
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2c5926']} />}
      >
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.topRow}>
            <View style={styles.profileContainer}>
              <View style={styles.avatarWrapper}>
                <Image
                  source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBlOtkJcf7pczeERIlxRfRpOAiZMZFfiqjQqmKp1exQy1BMcaUveCSg76Plb9C8XHfInqbOgvouwtW2fXouPNjJlRn-zcvcRVn1-eRYCtxP829iUR2PmGxPC-frp5qdg1g7Xfa3Avju8gK1QPtIfNNLhGP-g7Zh7aQDqYlQjaqzvKELFfg2chCk03JCyRMyQpE6LQ8zhvbPMqKZTz0cr1TKGIb17l78Q25pTfAtIcrHtNJQfEE2YdT9eGiIWscrjVthp3Fsai6SyFg' }}
                  style={styles.avatar}
                />
              </View>
              <View>
                <Text style={styles.greeting}>
                  {language === 'sn' ? 'Mhoro' : language === 'nd' ? 'Salibonani' : 'Hello'}, {user?.full_name?.split(' ')[0] || 'Farai'}
                </Text>
                <Text style={styles.location}>Harare, Zimbabwe</Text>
              </View>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.langButton}
                onPress={() => setShowLanguageModal(true)}
              >
                <Text style={styles.langEmoji}>
                  {languages.find(l => l.code === language)?.flag}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.notificationBtn}>
                <MaterialIcons name="notifications-none" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('status', language)}</Text>
              <Text style={styles.statValue}>3 {language === 'sn' ? 'Mapurazi ane hutano' : language === 'nd' ? 'Amapulazi aphilileyo' : 'Healthy Farms'}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('alerts', language)}</Text>
              <Text style={styles.statValue}>0 {language === 'sn' ? 'Yambiro' : language === 'nd' ? 'Izviyelelo' : 'Pending'}</Text>
            </View>
          </View>
        </View>

        {/* Action Card */}
        <View style={styles.actionSection}>
          <View style={styles.mainActionCard}>
            <View style={styles.iconCircle}>
              <MaterialIcons name="photo-camera" size={48} color="#2c5926" />
            </View>
            <Text style={styles.actionTitle}>{t('ai_detection', language)}</Text>
            <Text style={styles.actionSubtitle}>
              {language === 'sn'
                ? 'Nangisa khamera pachirimwa kuti uone zvirwere nekukurumidza.'
                : language === 'nd'
                  ? 'Khomba ikhamera esilini ukuze ubone imikhuhlane masinyane.'
                  : 'Point your camera at a crop to identify pests or diseases instantly.'}
            </Text>
            <TouchableOpacity
              style={styles.scanBtn}
              onPress={() => navigation.navigate('DiseaseDetection')}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name="focus-field" size={24} color="#FFF" style={styles.scanIcon} />
              <Text style={styles.scanBtnText}>{t('scan_crop', language)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Detections */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('recent_activity', language)}</Text>
            <TouchableOpacity onPress={() => navigation.navigate('History')}>
              <Text style={styles.viewAllText}>{t('view_all', language) || 'View All'}</Text>
            </TouchableOpacity>
          </View>

          {recentScans.length > 0 ? (
            recentScans.map((scan, index) => (
              <TouchableOpacity key={scan.id || index} style={styles.scanListItem}>
                <View style={styles.scanImageContainer}>
                  <MaterialIcons name="grass" size={32} color="rgba(44, 89, 38, 0.4)" />
                </View>
                <View style={styles.scanInfo}>
                  <Text style={styles.scanName}>{scan.disease_name || 'White Maize'}</Text>
                  <Text style={styles.scanTime}>Scanned 2 hours ago</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: '#e2f5e1' }]}>
                  <Text style={[styles.statusBadgeText, { color: '#2c5926' }]}>Healthy</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <>
              {/* Mock items for design parity if no history yet */}
              <TouchableOpacity style={styles.scanListItem}>
                <View style={styles.scanImageContainer}>
                  <Image
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBDhK73HZwjJqhwU6QuH3LFhcU7DBq1t7-yG8BxamzQLn3Cd5fnySqXJE7gmVrqKqMjfxCytYklfkRbrlJx3p5iPqSiq2onM9uVUDJXKbCsOqZMFnAuGIbxfQrcPw7lSatyYBx1xhh2-GxpMaLoKsYs2RdNTq1O4P7LE3f9uZLM3OtP0v2BYz7cMAd-r1e6381RNLpcY0cvTX29AnU_NOxMn8nes1MYwjvebjrcBkLoGAQZSQF6WemZVdbe1CVWZA_T19p0TmBiOJA' }}
                    style={styles.mockScanThumb}
                  />
                </View>
                <View style={styles.scanInfo}>
                  <Text style={styles.scanName}>White Maize</Text>
                  <Text style={styles.scanTime}>Scanned 2 hours ago</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: '#e2f5e1' }]}>
                  <Text style={[styles.statusBadgeText, { color: '#2c5926' }]}>Healthy</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.scanListItem}>
                <View style={styles.scanImageContainer}>
                  <Image
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDeaZ3O8-as7Wmg5kkpI689E5PrUBgWYnyuYpKxpYxn9zlLS9_sViM0VyOnMfJXhHsLh1QspLUe2U78dcODOlaKn2iF_X2bNlGhwZqjg9zvXwpqU8aR-ibyPv9mvuTcbMrxpQk0EvqAghiS8rqy0JXgq7hhArxJm0glHvclAPqFaM5T42lWcBPCFgY9D30M9AxiQE7f7kav55IJ_ESEEDDu00sqJQi5ZuCgTEEpIsNbDnGIUxX5lJC30SkI0ZyYVQFOXvzcsrPMPvw' }}
                    style={styles.mockScanThumb}
                  />
                </View>
                <View style={styles.scanInfo}>
                  <Text style={styles.scanName}>Roma Tomato</Text>
                  <Text style={styles.scanTime}>Scanned yesterday</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: '#fff3cd' }]}>
                  <Text style={[styles.statusBadgeText, { color: '#856404' }]}>Needs Attention</Text>
                </View>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Feature Cards Grid (Legacy, keeping for navigation but restyled if needed) */}
        <View style={styles.gridSection}>
          <View style={styles.grid}>
            <TouchableOpacity style={styles.gridCard} onPress={() => navigation.navigate('ShopFinder')}>
              <View style={[styles.gridIconCircle, { backgroundColor: '#e8f0fe' }]}>
                <MaterialIcons name="storefront" size={24} color="#1a73e8" />
              </View>
              <Text style={styles.gridCardTitle}>{t('find_shop', language)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.gridCard} onPress={() => navigation.navigate('Knowledge')}>
              <View style={[styles.gridIconCircle, { backgroundColor: '#fef7e0' }]}>
                <MaterialIcons name="menu-book" size={24} color="#f9ab00" />
              </View>
              <Text style={styles.gridCardTitle}>{t('knowledge', language)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal
        visible={showLanguageModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowLanguageModal(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('select_language', language)}</Text>
              <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageItem,
                  language === lang.code && styles.languageItemActive
                ]}
                onPress={() => {
                  changeLanguage(lang.code);
                  setShowLanguageModal(false);
                }}
              >
                <Text style={styles.languageEmoji}>{lang.flag}</Text>
                <Text style={[
                  styles.languageName,
                  language === lang.code && styles.languageNameActive
                ]}>
                  {lang.name}
                </Text>
                {language === lang.code && (
                  <MaterialCommunityIcons name="check-circle" size={20} color="#2c5926" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Basic Bottom Nav Overlay (Design parity) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
          <MaterialCommunityIcons name="home" size={26} color="#2c5926" />
          <Text style={[styles.navText, { color: '#2c5926', fontWeight: 'bold' }]}>HOME</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ShopFinder')}>
          <MaterialIcons name="shopping-bag" size={24} color="#9ca3af" />
          <Text style={styles.navText}>SHOP</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Knowledge')}>
          <MaterialIcons name="menu-book" size={24} color="#9ca3af" />
          <Text style={styles.navText}>LEARN</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
          <MaterialIcons name="person" size={24} color="#9ca3af" />
          <Text style={styles.navText}>PROFILE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f6'
  },
  scrollContent: {
    paddingBottom: 100
  },
  header: {
    backgroundColor: '#2c5926',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: 60,
    paddingBottom: 48,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  avatarWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginRight: 12
  },
  avatar: {
    width: '100%',
    height: '100%'
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF'
  },
  location: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)'
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  langButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  langEmoji: {
    fontSize: 18,
  },
  notificationBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  statLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1,
    marginBottom: 4
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF'
  },
  actionSection: {
    paddingHorizontal: 24,
    marginTop: -24
  },
  mainActionCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(44, 89, 38, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  actionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
    marginBottom: 8
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20
  },
  scanBtn: {
    backgroundColor: '#2c5926',
    width: '100%',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2c5926',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6
  },
  scanIcon: {
    marginRight: 8
  },
  scanBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold'
  },
  recentSection: {
    paddingHorizontal: 24,
    marginTop: 32
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111'
  },
  viewAllText: {
    color: '#2c5926',
    fontWeight: '600'
  },
  scanListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  scanImageContainer: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: 'rgba(44, 89, 38, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 12
  },
  mockScanThumb: {
    width: '100%',
    height: '100%'
  },
  scanInfo: {
    flex: 1
  },
  scanName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111'
  },
  scanTime: {
    fontSize: 12,
    color: '#888',
    marginTop: 2
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: 'bold'
  },
  gridSection: {
    paddingHorizontal: 24,
    marginTop: 12
  },
  grid: {
    flexDirection: 'row',
    gap: 12
  },
  gridCard: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  gridIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  gridCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#444'
  },
  bottomPadding: {
    height: 40
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  navText: {
    fontSize: 10,
    marginTop: 4,
    color: '#9ca3af',
    fontWeight: '500'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111',
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 12,
    backgroundColor: '#f6f7f6',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  languageItemActive: {
    backgroundColor: '#E8F5E9',
    borderColor: '#2c5926',
  },
  languageEmoji: {
    fontSize: 24,
    marginRight: 16,
  },
  languageName: {
    fontSize: 16,
    color: '#444',
    flex: 1,
  },
  languageNameActive: {
    fontWeight: 'bold',
    color: '#2c5926',
  },
});

export default DashboardScreen;

