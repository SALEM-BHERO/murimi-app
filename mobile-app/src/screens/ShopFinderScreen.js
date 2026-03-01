import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  TextInput,
  ScrollView,
  Dimensions,
  Image
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { getNearbyShops } from '../services/api';
import { useApp } from '../context/AppContext';
import { t } from '../utils/i18n';


const { width, height } = Dimensions.get('window');

const DEMO_SHOPS = [
  { id: '1', name: 'GreenAgro Stockists', address: 'CBD, Harare', phone_number: '+263 772 123 456', distance_km: 1.2, rating: 4.8, reviews: 120, open: 'Until 5:00 PM', lat: -17.8248, lng: 31.0530, types: ['grass', 'grain'] },
  { id: '2', name: 'Agrifoods Ltd', address: 'Workington, Harare', phone_number: '+263 242 756 231', distance_km: 2.3, rating: 4.5, reviews: 85, open: 'Until 4:30 PM', lat: -17.8350, lng: 31.0330, types: ['pest_control', 'grass'] },
];

const ShopFinderScreen = ({ navigation }) => {
  const { language } = useApp();
  const [shops, setShops] = useState(DEMO_SHOPS);
  const [loading, setLoading] = useState(true);
  const [selectedShop, setSelectedShop] = useState(DEMO_SHOPS[0]);
  const [userLocation, setUserLocation] = useState({ latitude: -17.8248, longitude: 31.0530 });
  const mapRef = useRef(null);

  useEffect(() => {
    loadShops();
  }, []);

  const loadShops = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setShops(DEMO_SHOPS);
      } else {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setUserLocation(loc.coords);
        const data = await getNearbyShops(loc.coords.latitude, loc.coords.longitude, 20);
        if (data.length > 0) {
          setShops(data.map(s => ({ ...s, rating: 4.5, reviews: 50, open: 'Until 5:00 PM', types: ['grass', 'grain'] })));
          setSelectedShop(data[0]);
        }
      }
    } catch (err) {
      setShops(DEMO_SHOPS);
    } finally {
      setLoading(false);
    }
  };

  const callShop = (phone) => {
    const url = Platform.select({ ios: `tel:${phone}`, android: `tel:${phone}` });
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Unable to make a call'));
  };

  const openDirections = (shop) => {
    const lat = shop.lat || -17.83;
    const lng = shop.lng || 31.05;
    const url = Platform.select({
      ios: `maps:?daddr=${lat},${lng}`,
      android: `google.navigation:q=${lat},${lng}`
    });
    Linking.openURL(url).catch(() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`));
  };

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialIcons name="arrow-back" size={24} color="#2c5926" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('find_shop', language)}</Text>
          <TouchableOpacity>
            <MaterialIcons name="notifications-none" size={24} color="#2c5926" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color="rgba(44, 89, 38, 0.6)" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('search_shops', language)}
            placeholderTextColor="#9ca3af"
            defaultValue="Harare CBD"
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          <TouchableOpacity style={[styles.filterChip, styles.activeChip]}>
            <MaterialIcons name="filter-list" size={16} color="#FFF" />
            <Text style={[styles.filterText, styles.activeFilterText]}>{t('all_shops', language)}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <MaterialIcons name="grass" size={16} color="#2c5926" />
            <Text style={styles.filterText}>{t('fertilizers', language)}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <MaterialIcons name="pest-control" size={16} color="#2c5926" />
            <Text style={styles.filterText}>{t('pesticides', language)}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Map Section */}
      <View style={styles.mapContainer}>
        {loading && !shops.length ? (
          <View style={styles.mapPlaceholder}>
            <ActivityIndicator size="large" color="#2c5926" />
          </View>
        ) : (
          <MapView
            ref={mapRef}
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
          >
            {shops.map((shop) => (
              <Marker
                key={shop.id}
                coordinate={{ latitude: shop.lat || -17.82, longitude: shop.lng || 31.05 }}
                onPress={() => setSelectedShop(shop)}
              >
                <View style={[styles.markerContainer, selectedShop?.id === shop.id && styles.activeMarker]}>
                  <Text style={styles.markerText}>{shop.name.split(' ')[0]}</Text>
                  <MaterialIcons
                    name="location-on"
                    size={32}
                    color={selectedShop?.id === shop.id ? "#2c5926" : "rgba(44, 89, 38, 0.6)"}
                  />
                </View>
              </Marker>
            ))}
          </MapView>
        )}

        {/* Floating Controls */}
        <View style={styles.mapControls}>
          <TouchableOpacity style={styles.mapControlBtn}>
            <MaterialIcons name="add" size={24} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.mapControlBtn, { borderTopWidth: 1, borderTopColor: '#eee' }]}>
            <MaterialIcons name="remove" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.myLocationBtn}>
          <MaterialIcons name="my-location" size={24} color="#2c5926" />
        </TouchableOpacity>
      </View>

      {/* Shop Detail Card */}
      {selectedShop && (
        <View style={styles.detailCardContainer}>
          <View style={styles.detailCard}>
            <View style={styles.dragBar} />

            <View style={styles.cardInfoRow}>
              <View style={styles.mainInfo}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>NEAREST STOCKIST</Text>
                </View>
                <Text style={styles.shopName}>{selectedShop.name}</Text>
                <View style={styles.locRow}>
                  <MaterialIcons name="near-me" size={14} color="#9ca3af" />
                  <Text style={styles.locText}>{selectedShop.distance_km}km away • {selectedShop.address}</Text>
                </View>
              </View>
              <View style={styles.statusInfo}>
                <Text style={styles.openStatus}>Open</Text>
                <Text style={styles.openTime}>{selectedShop.open}</Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.miniStat}>
                <Text style={styles.statLineLabel}>AVAILABLE</Text>
                <View style={styles.typeIcons}>
                  {selectedShop.types?.map(t => (
                    <MaterialIcons key={t} name={t} size={18} color="#2c5926" />
                  ))}
                </View>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.statLineLabel}>RATING</Text>
                <View style={styles.ratingRow}>
                  <MaterialIcons name="star" size={18} color="#f9ab00" />
                  <Text style={styles.ratingText}>{selectedShop.rating}</Text>
                  <Text style={styles.reviewsText}>({selectedShop.reviews})</Text>
                </View>
              </View>
            </View>

            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.directionsBtn} onPress={() => openDirections(selectedShop)}>
                <MaterialIcons name="directions" size={24} color="#FFF" />
                <Text style={styles.directionsText}>{language === 'sn' ? 'Mirayiridzo' : language === 'nd' ? 'Izikhombisi' : 'Get Directions'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => callShop(selectedShop.phone_number)}>
                <MaterialIcons name="call" size={24} color="#2c5926" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <MaterialIcons name="share" size={24} color="#2c5926" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Bottom Nav Mockup */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Dashboard')}>
          <MaterialCommunityIcons name="home-outline" size={24} color="#9ca3af" />
          <Text style={styles.navText}>{t('dashboard', language)}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setSelectedShop(null)}>
          <MaterialCommunityIcons name="map-marker" size={24} color="#2c5926" />
          <Text style={[styles.navText, { color: '#2c5926' }]}>{t('find_shop', language)}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <MaterialCommunityIcons name="shopping-outline" size={24} color="#9ca3af" />
          <Text style={styles.navText}>Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <MaterialCommunityIcons name="account-outline" size={24} color="#9ca3af" />
          <Text style={styles.navText}>{t('profile', language)}</Text>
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
  header: {
    backgroundColor: '#FFF',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(44, 89, 38, 0.1)',
    zIndex: 10
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111'
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f6f7f6',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 16
  },
  searchIcon: {
    marginRight: 10
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111'
  },
  filterRow: {
    flexDirection: 'row'
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(44, 89, 38, 0.05)',
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(44, 89, 38, 0.1)'
  },
  activeChip: {
    backgroundColor: '#2c5926',
    borderColor: '#2c5926'
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2c5926',
    marginLeft: 6
  },
  activeFilterText: {
    color: '#FFF'
  },
  mapContainer: {
    flex: 1,
    position: 'relative'
  },
  map: {
    ...StyleSheet.absoluteFillObject
  },
  mapPlaceholder: {
    flex: 1,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center'
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  markerText: {
    backgroundColor: '#2c5926',
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4
  },
  activeMarker: {
    transform: [{ scale: 1.2 }]
  },
  mapControls: {
    position: 'absolute',
    top: 20,
    right: 16,
    backgroundColor: '#FFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5
  },
  mapControlBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center'
  },
  myLocationBtn: {
    position: 'absolute',
    bottom: height * 0.4 + 20,
    right: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8
  },
  detailCardContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 80, // Space for bottom nav
    zIndex: 20
  },
  detailCard: {
    backgroundColor: '#FFF',
    borderRadius: 32,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.15,
    shadowRadius: 25,
    elevation: 15
  },
  dragBar: {
    width: 40,
    height: 6,
    backgroundColor: '#eee',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 16
  },
  cardInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  mainInfo: {
    flex: 1
  },
  badge: {
    backgroundColor: 'rgba(44, 89, 38, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#2c5926',
    letterSpacing: 0.5
  },
  shopName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111'
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6
  },
  locText: {
    fontSize: 13,
    color: '#9ca3af',
    marginLeft: 4
  },
  statusInfo: {
    alignItems: 'flex-end'
  },
  openStatus: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4ade80'
  },
  openTime: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#f6f7f6',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24
  },
  miniStat: {
    flex: 1
  },
  statLineLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#9ca3af',
    letterSpacing: 1,
    marginBottom: 4
  },
  typeIcons: {
    flexDirection: 'row',
    gap: 8
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  ratingText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#111',
    marginLeft: 4
  },
  reviewsText: {
    fontSize: 12,
    color: '#9ca3af',
    marginLeft: 4
  },
  cardActions: {
    flexDirection: 'row',
    gap: 12
  },
  directionsBtn: {
    flex: 1,
    backgroundColor: '#2c5926',
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2c5926',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10
  },
  directionsText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8
  },
  iconBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(44, 89, 38, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(44, 89, 38, 0.1)'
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
    right: 0,
    zIndex: 30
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

export default ShopFinderScreen;

