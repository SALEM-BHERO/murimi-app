import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image
} from 'react-native';

const ResultsScreen = ({ navigation, route }) => {
  const { result, imageUri } = route.params || {};
  const detection = result?.detection || {};
  const predictions = result?.predictions || [];
  const diseaseInfo = result?.disease_info || {};
  const confidencePercent = Math.round((detection.confidence || 0) * 100);

  const getConfidenceColor = (conf) => {
    if (conf >= 0.8) return '#EF4444';
    if (conf >= 0.5) return '#F59E0B';
    return '#16A34A';
  };

  return (
    <ScrollView style={styles.container}>
      {/* Image Preview */}
      {imageUri && (
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.image} />
          <View style={styles.imageBadge}>
            <Text style={styles.imageBadgeText}>Scanned ✓</Text>
          </View>
        </View>
      )}

      {/* Primary Result */}
      <View style={styles.resultCard}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultEmoji}>🦠</Text>
          <View style={styles.resultHeaderText}>
            <Text style={styles.resultLabel}>Detected Disease</Text>
            <Text style={styles.resultDisease}>{detection.disease_name || 'Unknown'}</Text>
          </View>
        </View>

        {/* Confidence Bar */}
        <View style={styles.confidenceSection}>
          <View style={styles.confidenceHeader}>
            <Text style={styles.confidenceLabel}>Confidence</Text>
            <Text style={[styles.confidenceValue, { color: getConfidenceColor(detection.confidence) }]}>
              {confidencePercent}%
            </Text>
          </View>
          <View style={styles.confidenceBarBg}>
            <View
              style={[
                styles.confidenceBarFill,
                {
                  width: `${confidencePercent}%`,
                  backgroundColor: getConfidenceColor(detection.confidence)
                }
              ]}
            />
          </View>
        </View>

        {detection.crop_type && (
          <View style={styles.cropBadge}>
            <Text style={styles.cropBadgeText}>🌾 {detection.crop_type}</Text>
          </View>
        )}
      </View>

      {/* Top 3 Predictions */}
      {predictions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top Predictions</Text>
          {predictions.map((pred, i) => (
            <View key={i} style={styles.predictionRow}>
              <Text style={styles.predictionRank}>#{i + 1}</Text>
              <Text style={styles.predictionName}>{pred.disease_name}</Text>
              <Text style={styles.predictionConf}>{Math.round(pred.confidence * 100)}%</Text>
            </View>
          ))}
        </View>
      )}

      {/* Symptoms */}
      {diseaseInfo.symptoms && (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>⚡ Symptoms</Text>
          <Text style={styles.infoText}>{diseaseInfo.symptoms}</Text>
        </View>
      )}

      {/* Treatment */}
      {diseaseInfo.treatment && (
        <View style={[styles.infoCard, { borderLeftColor: '#16A34A' }]}>
          <Text style={styles.infoTitle}>💊 Treatment</Text>
          {diseaseInfo.treatment.split('\n').map((step, i) => (
            <Text key={i} style={styles.infoStep}>{step}</Text>
          ))}
        </View>
      )}

      {/* Prevention */}
      {diseaseInfo.prevention && (
        <View style={[styles.infoCard, { borderLeftColor: '#2563EB' }]}>
          <Text style={styles.infoTitle}>🛡️ Prevention</Text>
          {diseaseInfo.prevention.split('\n').map((step, i) => (
            <Text key={i} style={styles.infoStep}>{step}</Text>
          ))}
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionPrimary}
          onPress={() => navigation.navigate('DiseaseDetection')}
        >
          <Text style={styles.actionPrimaryText}>📸 Scan Again</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionSecondary}
          onPress={() => navigation.navigate('Dashboard')}
        >
          <Text style={styles.actionSecondaryText}>🏠 Dashboard</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  imageContainer: {
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    height: 200,
    position: 'relative'
  },
  image: {
    width: '100%',
    height: '100%'
  },
  imageBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(22, 163, 74, 0.9)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  imageBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  resultCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },
  resultEmoji: {
    fontSize: 36,
    marginRight: 14
  },
  resultHeaderText: {
    flex: 1
  },
  resultLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500'
  },
  resultDisease: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginTop: 2
  },
  confidenceSection: {
    marginBottom: 12
  },
  confidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6
  },
  confidenceLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500'
  },
  confidenceValue: {
    fontSize: 16,
    fontWeight: '800'
  },
  confidenceBarBg: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden'
  },
  confidenceBarFill: {
    height: 8,
    borderRadius: 4
  },
  cropBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F0FDF4',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  cropBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#166534'
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12
  },
  predictionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6'
  },
  predictionRank: {
    fontSize: 14,
    fontWeight: '700',
    color: '#9CA3AF',
    width: 32
  },
  predictionName: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    fontWeight: '500'
  },
  predictionConf: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6B7280'
  },
  infoCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8
  },
  infoText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22
  },
  infoStep: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 24,
    paddingLeft: 4
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 8,
    gap: 12
  },
  actionPrimary: {
    flex: 1,
    backgroundColor: '#16A34A',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  actionPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700'
  },
  actionSecondary: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  actionSecondaryText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '700'
  }
});

export default ResultsScreen;
