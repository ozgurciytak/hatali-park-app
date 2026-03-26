import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { Colors, Spacing, Typography } from '../theme';
import { DatabaseService, Ad } from '../services/DatabaseService';
import { ExternalLink, Info } from 'lucide-react-native';

export const AdBanner = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchAds();
  }, []);

  useEffect(() => {
    if (ads.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % ads.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [ads]);

  const fetchAds = async () => {
    const { data } = await DatabaseService.getAds();
    if (data && data.length > 0) {
      setAds(data as Ad[]);
    }
    setLoading(false);
  };

  const handlePress = () => {
    const ad = ads[currentIndex];
    if (ad && ad.link) {
      Linking.openURL(ad.link);
    }
  };

  if (loading) return null;
  if (ads.length === 0) return null;

  const currentAd = ads[currentIndex];

  return (
    <TouchableOpacity style={styles.container} onPress={handlePress} activeOpacity={0.9}>
      <Image source={{ uri: currentAd.image_url }} style={styles.image} />
      <View style={styles.overlay}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Sponsorlu</Text>
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>{currentAd.title}</Text>
          <Text style={styles.description} numberOfLines={1}>{currentAd.description}</Text>
        </View>
        {currentAd.link ? (
          <View style={styles.linkIcon}>
            <ExternalLink size={16} color={Colors.white} />
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.m,
    borderRadius: 16,
    overflow: 'hidden',
    height: 100,
    backgroundColor: Colors.surface,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 10,
    color: '#000',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: Spacing.s,
  },
  title: {
    ...Typography.body,
    color: Colors.white,
    fontFamily: 'Outfit-Bold',
    fontSize: 18,
  },
  description: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.8)',
  },
  linkIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
