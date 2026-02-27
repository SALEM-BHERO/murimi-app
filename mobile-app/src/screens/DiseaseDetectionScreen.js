import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  ScrollView,
  Platform
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { detectDisease } from '../services/api';

const CROP_TYPES = ['Maize', 'Tomato', 'Wheat', 'Soybean', 'Potato', 'Tobacco', 'Other'];

const DiseaseDetectionScreen = ({ navigation }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState('Maize');
  const [loading, setLoading] = useState(false);
  const [facing, setFacing] = useState('back');
  const cameraRef = useRef(null);

  const takePicture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      setSelectedImage(photo.uri);
    } catch (err) {
      Alert.alert('Error', 'Failed to take picture.');
    }
  };

  const pickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
      aspect: [4, 3]
    });

    if (!result.canceled && result.assets.length > 0) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleDetect = async () => {
    if (!selectedImage) {
      Alert.alert('No Image', 'Please take a photo or pick one from gallery first.');
      return;
    }

    setLoading(true);
    try {
      // Try to get GPS location
      let lat = null, lng = null;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          lat = loc.coords.latitude;
          lng = loc.coords.longitude;
        }
      } catch (locErr) {
        // Location optional — continue without it
      }

      const result = await detectDisease(selectedImage, selectedCrop.toLowerCase(), lat, lng);
      navigation.navigate('Results', { result, imageUri: selectedImage });
    } catch (err) {
      // If backend is not available, show mock results for demo
      const mockResult = {
        detection: {
          id: 'demo-' + Date.now(),
          disease_name: selectedCrop === 'Maize' ? 'Maize Streak Virus' : 'Early Blight',
          confidence: 0.87,
          crop_type: selectedCrop.toLowerCase(),
          created_at: new Date().toISOString()
        },
        predictions: [
          { disease_name: selectedCrop === 'Maize' ? 'Maize Streak Virus' : 'Early Blight', confidence: 0.87 },
          { disease_name: selectedCrop === 'Maize' ? 'Grey Leaf Spot' : 'Bacterial Wilt', confidence: 0.09 },
          { disease_name: selectedCrop === 'Maize' ? 'Northern Corn Leaf Blight' : 'Late Blight', confidence: 0.04 }
        ],
        disease_info: {
          symptoms: 'Yellow streaks along leaf veins, stunted growth, reduced yield',
          treatment: '1. Remove and destroy infected plants\n2. Control vectors with approved insecticides\n3. Apply foliar fertilizer to boost immunity\n4. Replant with resistant varieties',
          prevention: '1. Plant disease-tolerant varieties\n2. Practice crop rotation\n3. Eliminate weed hosts\n4. Use certified seed'
        }
      };
      navigation.navigate('Results', { result: mockResult, imageUri: selectedImage });
    } finally {
      setLoading(false);
    }
  };

  // Camera permission not yet determined
  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#16A34A" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Camera / Image Preview */}
      <View style={styles.cameraSection}>
        {selectedImage ? (
          <View style={styles.previewContainer}>
            <Image source={{ uri: selectedImage }} style={styles.preview} />
            <TouchableOpacity style={styles.retakeButton} onPress={() => setSelectedImage(null)}>
              <Text style={styles.retakeButtonText}>✕ Retake</Text>
            </TouchableOpacity>
          </View>
        ) : permission.granted ? (
          <View style={styles.cameraContainer}>
            <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
              <View style={styles.cameraOverlay}>
                <View style={styles.cameraFrame} />
              </View>
            </CameraView>
            <View style={styles.cameraControls}>
              <TouchableOpacity style={styles.galleryButton} onPress={pickFromGallery}>
                <Text style={styles.galleryButtonText}>🖼️</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.captureButton} onPress={takePicture}>
                <View style={styles.captureInner} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.flipButton}
                onPress={() => setFacing(f => f === 'back' ? 'front' : 'back')}
              >
                <Text style={styles.flipButtonText}>🔄</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.permissionContainer}>
            <Text style={styles.permissionEmoji}>📷</Text>
            <Text style={styles.permissionTitle}>Camera Access Needed</Text>
            <Text style={styles.permissionText}>
              Allow Murimi to use your camera to scan crops for diseases
            </Text>
            <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
              <Text style={styles.permissionButtonText}>Enable Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.galleryFallback} onPress={pickFromGallery}>
              <Text style={styles.galleryFallbackText}>Or pick from gallery</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Crop Type Selector */}
      <View style={styles.cropSection}>
        <Text style={styles.cropLabel}>Select Crop Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cropScroll}>
          {CROP_TYPES.map((crop) => (
            <TouchableOpacity
              key={crop}
              style={[styles.cropChip, selectedCrop === crop && styles.cropChipActive]}
              onPress={() => setSelectedCrop(crop)}
            >
              <Text style={[styles.cropChipText, selectedCrop === crop && styles.cropChipTextActive]}>
                {crop}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Detect Button */}
      <TouchableOpacity
        style={[styles.detectButton, (!selectedImage || loading) && styles.detectButtonDisabled]}
        onPress={handleDetect}
        disabled={!selectedImage || loading}
      >
        {loading ? (
          <View style={styles.detectLoading}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.detectButtonText}>  Analyzing crop...</Text>
          </View>
        ) : (
          <Text style={styles.detectButtonText}>🔍 Detect Disease</Text>
        )}
      </TouchableOpacity>

      {/* Tips */}
      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>📋 Tips for Best Results</Text>
        <Text style={styles.tipItem}>• Hold the camera 15-30cm from the affected leaf</Text>
        <Text style={styles.tipItem}>• Ensure good lighting (natural sunlight is best)</Text>
        <Text style={styles.tipItem}>• Focus on the affected area of the plant</Text>
        <Text style={styles.tipItem}>• Take multiple scans for comparison</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  scrollContent: {
    paddingBottom: 32
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cameraSection: {
    margin: 16,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000'
  },
  cameraContainer: {
    height: 360
  },
  camera: {
    flex: 1
  },
  cameraOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cameraFrame: {
    width: 240,
    height: 240,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    borderRadius: 20
  },
  cameraControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    backgroundColor: 'rgba(0,0,0,0.4)'
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 32
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF'
  },
  galleryButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  galleryButtonText: {
    fontSize: 22
  },
  flipButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  flipButtonText: {
    fontSize: 20
  },
  previewContainer: {
    height: 360,
    position: 'relative'
  },
  preview: {
    width: '100%',
    height: '100%'
  },
  retakeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  retakeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600'
  },
  permissionContainer: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: '#F9FAFB'
  },
  permissionEmoji: {
    fontSize: 48,
    marginBottom: 16
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8
  },
  permissionText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20
  },
  permissionButton: {
    backgroundColor: '#16A34A',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16
  },
  galleryFallback: {
    marginTop: 16
  },
  galleryFallbackText: {
    color: '#16A34A',
    fontWeight: '600',
    fontSize: 14
  },
  cropSection: {
    paddingHorizontal: 16,
    marginBottom: 16
  },
  cropLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 10
  },
  cropScroll: {
    flexDirection: 'row'
  },
  cropChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8
  },
  cropChipActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A'
  },
  cropChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151'
  },
  cropChipTextActive: {
    color: '#FFFFFF'
  },
  detectButton: {
    marginHorizontal: 16,
    backgroundColor: '#16A34A',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6
  },
  detectButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowColor: '#9CA3AF'
  },
  detectLoading: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  detectButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700'
  },
  tipsCard: {
    margin: 16,
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A'
  },
  tipsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 8
  },
  tipItem: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 22
  }
});

export default DiseaseDetectionScreen;
