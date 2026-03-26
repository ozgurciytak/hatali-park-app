import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Linking, Platform, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { MapPin, Navigation, Info, Car } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';
import { UMRANIYE_PARKING_LOTS, ParkingLot } from '../utils/parkingLots';
import { getDistance, formatDistance } from '../utils/distance';

export const ParkingFinderScreen = () => {
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
  const [sortedLots, setSortedLots] = useState<(ParkingLot & { distance?: number })[]>(UMRANIYE_PARKING_LOTS);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Konum izni reddedildi. En yakın otoparkları bulmak için konum izni gereklidir.');
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      
      const enriched = UMRANIYE_PARKING_LOTS.map(lot => ({
        ...lot,
        distance: getDistance(
          location.coords.latitude,
          location.coords.longitude,
          lot.latitude,
          lot.longitude
        )
      })).sort((a, b) => (a.distance || 0) - (b.distance || 0));

      setSortedLots(enriched);
      setLoading(false);
    })();
  }, []);

  const openInMaps = (lat: number, lon: number, label: string) => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${lat},${lon}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    if (url) {
      Linking.openURL(url);
    }
  };

  const renderItem = ({ item }: { item: ParkingLot & { distance?: number } }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{item.type}</Text>
        </View>
        {item.distance !== undefined && (
          <Text style={styles.distanceText}>{formatDistance(item.distance)}</Text>
        )}
      </View>
      <Text style={styles.lotName}>{item.name}</Text>
      <View style={styles.addressContainer}>
        <MapPin size={14} color={Colors.textSecondary} />
        <Text style={styles.addressText} numberOfLines={2}>{item.address}</Text>
      </View>
      <TouchableOpacity 
        style={styles.navButton} 
        onPress={() => openInMaps(item.latitude, item.longitude, item.name)}
      >
        <Navigation size={18} color={Colors.white} />
        <Text style={styles.navButtonText}>Yol Tarifi Al</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Konumunuz alınıyor ve en yakın otoparklar listeleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Car size={24} color={Colors.primary} />
        <Text style={styles.headerTitle}>Ümraniye Otoparkları</Text>
      </View>
      
      {errorMsg ? (
        <View style={styles.errorContainer}>
          <Info size={24} color={Colors.error} />
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      <FlatList
        data={sortedLots}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={() => (
          <Text style={styles.listHeader}>Size en yakın otoparklar aşağıda listelenmiştir.</Text>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.l,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    ...Typography.h2,
    color: Colors.primary,
    marginLeft: Spacing.s,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.m,
    textAlign: 'center',
  },
  listContent: {
    padding: Spacing.m,
  },
  listHeader: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: Spacing.m,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  typeBadge: {
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeText: {
    ...Typography.caption,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  distanceText: {
    ...Typography.caption,
    color: Colors.success,
    fontWeight: 'bold',
  },
  lotName: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.m,
  },
  addressText: {
    ...Typography.caption,
    marginLeft: 4,
    flex: 1,
  },
  navButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: Spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonText: {
    ...Typography.body,
    color: Colors.white,
    fontWeight: 'bold',
    marginLeft: Spacing.s,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.error + '10',
    margin: Spacing.m,
    padding: Spacing.m,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    marginLeft: Spacing.s,
    flex: 1,
  },
});
