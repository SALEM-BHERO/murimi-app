import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  StatusBar,
  Dimensions,
  Share
} from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { t } from '../utils/i18n';

const { width } = Dimensions.get('window');

const ResultsScreen = ({ navigation, route }) => {
  const { language } = useApp();
  const { result, imageUri } = route.params || {};
  const detection = result?.detection || {};
  const predictions = result?.predictions || [];
  const diseaseInfo = result?.disease_info || {};
  const translations = result?.translations || {};
  const confidencePercent = Math.round((detection.confidence || 0) * 100);

  // Get localized content from AI result or fallback to English
  const localizedTitle = translations[language]?.name || detection.disease_name;
  const localizedSymptoms = translations[language]?.symptoms || diseaseInfo.symptoms;
  const localizedTreatment = translations[language]?.treatment || diseaseInfo.treatment;
  const localizedPrevention = translations[language]?.prevention || diseaseInfo.prevention;

  const onShare = async () => {
    try {
      await Share.share({
        message: `Murimi App Detection Result: ${detection.disease_name || 'Crop Disease'} detected with ${confidencePercent}% confidence.`,
      });
    } catch (error) {
      console.error(error.message);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={24} color="#2c5926" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('results', language)}</Text>
        <TouchableOpacity style={styles.shareBtn} onPress={onShare}>
          <MaterialIcons name="share" size={24} color="#2c5926" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Section with Image and Badge */}
        <View style={styles.heroSection}>
          <Image source={{ uri: imageUri || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAbD3L9qev4hSutFvI651ZejiAfJGgTmbyb68hsrtW66aubhNmjOrldw5smTBKEMlssqmZdM8uJn6P3v2G8Nv86iHn6a9G8WLR-ChZKxuWlrqpiZHeTeFdEUh0d2TRqYn2XIeIXlptmoa9aQ9jePt-ydmaxeZNCBqmSIXlXAJ1gGMUFNQexnYjRLmnS32YkgoBcUHX6t7ZR37dBelC4RoTaMm5l-PUo5QA0xi3KCWp5PayjCNrVG1TcELi6Xs0khMSQBIeyGop-bCA' }} style={styles.heroImage} />
          <View style={styles.gradientOverlay} />

          <View style={styles.imageBadge}>
            <MaterialIcons name="verified" size={16} color="#FFF" style={styles.badgeIcon} />
            <Text style={styles.badgeText}>{confidencePercent}% {t('confidence', language)}</Text>
          </View>

          <Text style={styles.diseaseTitle}>{localizedTitle || 'Maize Streak Virus'}</Text>
        </View>

        {/* Symptoms Section */}
        <View style={styles.infoCard}>
          <View style={styles.infoContent}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="info" size={20} color="#2c5926" />
              <Text style={styles.cardTitle}>{t('symptoms', language)}</Text>
            </View>
            <Text style={styles.cardBody}>
              {localizedSymptoms || "Look for broken, yellowish to white streaks that run parallel to the leaf veins. Streaks are usually uniform in width and distributed throughout the leaf surface, starting from the base."}
            </Text>
          </View>
        </View>

        {/* Treatment Steps */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="healing" size={22} color="#2c5926" />
            <Text style={styles.sectionTitle}>{t('treatment', language)}</Text>
          </View>

          <View style={styles.stepsList}>
            {(localizedTreatment || "Remove infected plants\nApply insecticides\nClear grassy weeds").split('\n').map((step, i) => (
              <View key={i} style={styles.stepItem}>
                <MaterialIcons name="check-circle" size={20} color="#2c5926" style={styles.stepIcon} />
                <Text style={styles.stepText}>{step.replace(/^\d+\.\s*/, '')}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Prevention */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="shield" size={22} color="#2c5926" />
            <Text style={styles.sectionTitle}>{t('prevention', language)}</Text>
          </View>
          <Text style={styles.preventionBody}>
            {localizedPrevention || "The best long-term strategy is planting resistant maize varieties. Ensure proper spacing between plants and maintain optimal soil health with organic fertilizers."}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('ShopFinder')}
          >
            <MaterialIcons name="storefront" size={24} color="#FFF" />
            <Text style={styles.primaryBtnText}>{t('find_nearby_shops', language)}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryBtn}>
            <MaterialIcons name="bookmark-border" size={24} color="#444" />
            <Text style={styles.secondaryBtnText}>{t('save_result', language)}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom Nav Mockup */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
          <MaterialCommunityIcons name="home-outline" size={24} color="#9ca3af" />
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DiseaseDetection')}>
          <MaterialCommunityIcons name="focus-field" size={24} color="#2c5926" />
          <Text style={[styles.navText, { color: '#2c5926' }]}>Scan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <MaterialCommunityIcons name="history" size={24} color="#9ca3af" />
          <Text style={styles.navText}>History</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <MaterialCommunityIcons name="lightbulb-outline" size={24} color="#9ca3af" />
          <Text style={styles.navText}>Tips</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(44, 89, 38, 0.1)'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111'
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center'
  },
  shareBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center'
  },
  scrollContent: {
    paddingBottom: 100
  },
  heroSection: {
    margin: 16,
    height: 320,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 10
  },
  heroImage: {
    width: '100%',
    height: '100%'
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)'
  },
  imageBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#2c5926',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20
  },
  badgeIcon: {
    marginRight: 4
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold'
  },
  diseaseTitle: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40
  },
  infoCard: {
    paddingHorizontal: 16,
    marginBottom: 24
  },
  infoContent: {
    backgroundColor: 'rgba(44, 89, 38, 0.05)',
    padding: 20,
    borderRadius: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2c5926'
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c5926',
    marginLeft: 8
  },
  cardBody: {
    fontSize: 14,
    color: '#444',
    lineHeight: 22
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111',
    marginLeft: 10
  },
  stepsList: {
    gap: 12
  },
  stepItem: {
    flexDirection: 'row',
    padding: 14,
    backgroundColor: '#f6f7f6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee'
  },
  stepIcon: {
    marginRight: 10,
    marginTop: 2
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#444',
    lineHeight: 20
  },
  preventionBody: {
    fontSize: 14,
    color: '#555',
    lineHeight: 22
  },
  actionContainer: {
    paddingHorizontal: 24,
    marginTop: 12,
    gap: 12
  },
  primaryBtn: {
    backgroundColor: '#2c5926',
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
  primaryBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8
  },
  secondaryBtn: {
    backgroundColor: '#f0f0f0',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ddd'
  },
  secondaryBtnText: {
    color: '#444',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8
  },
  bottomNav: {
    height: 80,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0
  },
  navItem: {
    alignItems: 'center'
  },
  navText: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 4,
    fontWeight: '500'
  }
});

export default ResultsScreen;

