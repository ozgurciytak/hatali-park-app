import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Linking, Platform, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { MapPin, Navigation, Save, Trash2, Info, Navigation2 } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';

const STORAGE_KEY = '@car_location';

export const CarLocationScreen = () => {
  const [savedLocation, setSavedLocation] = useState<{ latitude: number, longitude: number, timestamp: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    loadSavedLocation();
  }, []);

  const loadSavedLocation = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue != null) {
        setSavedLocation(JSON.parse(jsonValue));
      }
    } catch (e) {
      console.error('Error loading car location', e);
    } finally {
      setInitialLoading(false);
    }
  };

  const saveCurrentLocation = async () => {
    setLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Yetki Reddedildi', 'Aracınızın yerini kaydetmek için konum izni gereklidir.');
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const newLoc = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        timestamp: Date.now()
      };

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newLoc));
      setSavedLocation(newLoc);
      Alert.alert('Başarılı', 'Aracınızın konumu başarıyla kaydedildi.');
    } catch (e) {
      console.error('Error saving car location', e);
      Alert.alert('Hata', 'Konum kaydedilirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const clearLocation = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setSavedLocation(null);
    } catch (e) {
      console.error('Error clearing car location', e);
    }
  };

  const navigateToCar = () => {
    if (!savedLocation) return;
    
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${savedLocation.latitude},${savedLocation.longitude}`;
    const label = 'Aracım';
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    if (url) {
      Linking.openURL(url);
    }
  };

  if (initialLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Navigation2 size={24} color={Colors.primary} />
        <Text style={styles.headerTitle}>Aracımı Bul</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.infoCard}>
          <Info size={24} color={Colors.primary} />
          <Text style={styles.infoText}>
            Aracınızı park ettiğinizde 'Konumu Kaydet' butonuna basarak yerini işaretleyin. 
            Daha sonra 'Aracımı Bul' butonuna basarak navigasyonu başlatabilirsiniz.
          </Text>
        </View>

        {savedLocation ? (
          <View style={styles.savedCard}>
            <View style={styles.savedHeader}>
              <MapPin size={32} color={Colors.success} />
              <View style={styles.savedTextContainer}>
                <Text style={styles.savedTitle}>Konum Kayıtlı</Text>
                <Text style={styles.savedSubtitle}>
                  Kayıt zamanı: {new Date(savedLocation.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.actionButton} onPress={navigateToCar}>
              <Navigation size={20} color={Colors.white} />
              <Text style={styles.actionButtonText}>Aracıma Yol Tarifi Al</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={clearLocation}>
              <Trash2 size={20} color={Colors.error} />
              <Text style={styles.deleteButtonText}>Kayıtlı Konumu Sil</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <MapPin size={48} color={Colors.border} />
            <Text style={styles.emptyText}>Henüz bir konum kaydedilmedi.</Text>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.saveButton, loading && styles.disabledButton]} 
          onPress={saveCurrentLocation}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Save size={20} color={Colors.white} />
              <Text style={styles.saveButtonText}>Aracın Konumunu Kaydet</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
    marginLeft: Spacing.s,
    color: Colors.primary,
  },
  content: {
    padding: Spacing.l,
    flex: 1,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.primary + '10',
    padding: Spacing.m,
    borderRadius: 16,
    marginBottom: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  infoText: {
    ...Typography.caption,
    color: Colors.text,
    marginLeft: Spacing.s,
    flex: 1,
  },
  savedCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    marginBottom: Spacing.xl,
  },
  savedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  savedTextContainer: {
    marginLeft: Spacing.m,
  },
  savedTitle: {
    ...Typography.h3,
    color: Colors.success,
  },
  savedSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: Colors.border,
    marginBottom: Spacing.xl,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.m,
  },
  actionButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: Spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  actionButtonText: {
    ...Typography.body,
    color: Colors.white,
    fontWeight: 'bold',
    marginLeft: Spacing.s,
  },
  deleteButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  deleteButtonText: {
    ...Typography.body,
    color: Colors.error,
    fontWeight: 'bold',
    marginLeft: Spacing.s,
  },
  saveButton: {
    flexDirection: 'row',
    backgroundColor: Colors.secondary,
    borderRadius: 16,
    padding: Spacing.l,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: Spacing.m,
    elevation: 4,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveButtonText: {
    ...Typography.h3,
    color: Colors.white,
    marginLeft: Spacing.s,
  },
  disabledButton: {
    opacity: 0.7,
  },
});
