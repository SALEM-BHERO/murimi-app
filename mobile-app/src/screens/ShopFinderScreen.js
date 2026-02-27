import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Linking,
  Platform
} from 'react-native';
import * as Location from 'expo-location';
import { getNearbyShops } from '../services/api';

// Sample shops for demo/fallback when backend is not connected
const DEMO_SHOPS = [
  { id: '1', name: 'Agrifoods (Pvt) Ltd', address: '14 Coventry Rd, Workington, Harare', phone_number: '+263 242 756 231', distance_km: 2.3 },
  { id: '2', name: 'Farm & City Centre', address: 'Corner Julius Nyerere Way, Harare', phone_number: '+263 242 791 681', distance_km: 3.8 },
  { id: '3', name: 'ZFC Limited — Msasa Depot', address: 'Mutare Rd, Msasa, Harare', phone_number: '+263 242 487 021', distance_km: 5.1 },
  { id: '4', name: 'Windmill (Pvt) Ltd', address: '19 Dagenham Rd, Willowvale, Harare', phone_number: '+263 242 661 651', distance_km: 6.7 },
  { id: '5', name: 'Cropserve Zimbabwe', address: '32 The Chase, Mt Pleasant, Harare', phone_number: '+263 242 335 445', distance_km: 8.2 },
  { id: '6', name: 'Agriseeds (Pvt) Ltd', address: '22a Borrowdale Rd, Harare', phone_number: '+263 242 886 990', distance_km: 10.5 },
  { id: '7', name: 'Kutsaga Research Station Shop', address: 'Airport Rd, Harare', phone_number: '+263 242 575 289', distance_km: 12.1 },
  { id: '8', name: 'National Tested Seeds', address: '6 Endeavour Cres, Msasa, Harare', phone_number: '+263 242 487 811', distance_km: 14.3 }
];

const ShopFinderScreen = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [radius, setRadius] = useState(20);

  useEffect(() => {
    loadShops();
  }, []);

  const loadShops = async () => {
    setLoading(true);
    try {
      // Request location
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location Needed', 'Please enable location to find nearby shops.');
        setShops(DEMO_SHOPS);
        setLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setUserLocation(loc.coords);

      // Fetch from backend
      const data = await getNearbyShops(loc.coords.latitude, loc.coords.longitude, radius);
      setShops(data.length > 0 ? data : DEMO_SHOPS);
    } catch (err) {
      // Fallback to demo data
      setShops(DEMO_SHOPS);
    } finally {
      setLoading(false);
    }
  };

  const callShop = (phone) => {
    const url = Platform.select({
      ios: `tel:${phone}`,
      android: `tel:${phone}`
    });
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Unable to make a call'));
  };

  const openDirections = (shop) => {
    const lat = shop.lat || -17.83;
    const lng = shop.lng || 31.05;
    const url = Platform.select({
      ios: `maps:?daddr=${lat},${lng}`,
      android: `google.navigation:q=${lat},${lng}`
    });
    Linking.openURL(url).catch(() => {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`);
    });
  };

  const radiusOptions = [10, 20, 50];

  const renderShop = ({ item, index }) => (
    <View style={styles.shopCard}>
      <View style={styles.shopHeader}>
        <View style={styles.shopRank}>
          <Text style={styles.shopRankText}>{index + 1}</Text>
        </View>
        <View style={styles.shopInfo}>
          <Text style={styles.shopName}>{item.name}</Text>
          <Text style={styles.shopAddress}>📍 {item.address}</Text>
          {item.distance_km !== undefined && (
            <Text style={styles.shopDistance}>{item.distance_km.toFixed(1)} km away</Text>
          )}
        </View>
      </View>

      <View style={styles.shopActions}>
        {item.phone_number && (
          <TouchableOpacity style={styles.callButton} onPress={() => callShop(item.phone_number)}>
            <Text style={styles.callButtonText}>📞 Call</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.directionsButton} onPress={() => openDirections(item)}>
          <Text style={styles.directionsButtonText}>🗺️ Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#16A34A" />
        <Text style={styles.loadingText}>Finding nearby shops...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🏪 Agrochemical Shops</Text>
        <Text style={styles.headerSubtitle}>
          {shops.length} shop{shops.length !== 1 ? 's' : ''} found near you
        </Text>
      </View>

      {/* Radius Filter */}
      <View style={styles.filterRow}>
        <Text style={styles.filterLabel}>Search radius:</Text>
        {radiusOptions.map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.radiusChip, radius === r && styles.radiusChipActive]}
            onPress={() => { setRadius(r); loadShops(); }}
          >
            <Text style={[styles.radiusChipText, radius === r && styles.radiusChipTextActive]}>
              {r} km
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Shop List */}
      <FlatList
        data={shops}
        keyExtractor={(item) => item.id}
        renderItem={renderShop}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyText}>No shops found nearby</Text>
            <Text style={styles.emptySubtext}>Try increasing the search radius</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB'
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#6B7280'
  },
  header: {
    backgroundColor: '#1E40AF',
    paddingTop: 16,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#BFDBFE',
    marginTop: 4
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  filterLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginRight: 8
  },
  radiusChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8
  },
  radiusChipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB'
  },
  radiusChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151'
  },
  radiusChipTextActive: {
    color: '#FFFFFF'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24
  },
  shopCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2
  },
  shopHeader: {
    flexDirection: 'row',
    marginBottom: 12
  },
  shopRank: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  shopRankText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2563EB'
  },
  shopInfo: {
    flex: 1
  },
  shopName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4
  },
  shopAddress: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18
  },
  shopDistance: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
    marginTop: 4
  },
  shopActions: {
    flexDirection: 'row',
    gap: 8
  },
  callButton: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BBF7D0'
  },
  callButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#166534'
  },
  directionsButton: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE'
  },
  directionsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E40AF'
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151'
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4
  }
});

export default ShopFinderScreen;
