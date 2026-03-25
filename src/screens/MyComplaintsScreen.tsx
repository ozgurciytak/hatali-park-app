import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Colors, Spacing, Typography } from '../theme';
import { DatabaseService, ParkingReport } from '../services/DatabaseService';
import { supabase } from '../services/supabaseClient';
import { Clock, ChevronRight, AlertCircle } from 'lucide-react-native';

export const MyComplaintsScreen = ({ navigation }: any) => {
  const [reports, setReports] = useState<ParkingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const fetchReports = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      let plate = userData.user.user_metadata.plate;
      
      // Fallback: Eski hesaplar için adresten plakayı çek
      if (!plate && userData.user.user_metadata.address?.startsWith('Araç: ')) {
        plate = userData.user.user_metadata.address.replace('Araç: ', '');
      }

      if (!plate) {
        setLoading(false);
        return;
      }

      const { data, error } = await DatabaseService.getReportsByPlate(plate);
      if (error) throw error;
      setReports(data || []);
    } catch (error) {
      console.error('Şikayetler yüklenirken hata:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending': return { text: 'Bekliyor', color: Colors.secondary };
      case 'notified': return { text: 'Bilgi Verildi', color: Colors.primary };
      case 'sms_sent': return { text: 'SMS Gönderildi', color: Colors.error };
      case 'forwarded_to_police': return { text: 'Polis Bildirildi', color: Colors.error };
      case 'resolved': return { text: 'Çözüldü', color: Colors.success };
      default: return { text: status, color: Colors.textSecondary };
    }
  };

  const renderItem = ({ item }: { item: ParkingReport }) => {
    const statusInfo = getStatusInfo(item.status);
    
    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('Notification', { report: item })}
      >
        <Image source={{ uri: item.photo_url }} style={styles.thumbnail} />
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.plateText}>{item.plate_number}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
              <Text style={[styles.statusText, { color: statusInfo.color }]}>{statusInfo.text}</Text>
            </View>
          </View>
          
          <Text style={styles.reasonText} numberOfLines={1}>{item.ihlal_nedeni}</Text>
          
          <View style={styles.cardFooter}>
            <Clock size={14} color={Colors.textSecondary} />
            <Text style={styles.dateText}>
              {formatDate(item.created_at)}
            </Text>
          </View>
        </View>
        <ChevronRight size={20} color={Colors.border} />
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id!}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          fetchReports();
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <AlertCircle size={48} color={Colors.border} />
            <Text style={styles.emptyText}>Henüz bir şikayet bulunmuyor.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.m },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  thumbnail: { width: 60, height: 60, borderRadius: 8, marginRight: Spacing.m },
  cardContent: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  plateText: { ...Typography.body, fontWeight: 'bold', color: Colors.primary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: 'bold' },
  reasonText: { ...Typography.caption, color: Colors.text, marginBottom: 6 },
  cardFooter: { flexDirection: 'row', alignItems: 'center' },
  dateText: { ...Typography.caption, marginLeft: 4, color: Colors.textSecondary },
  emptyContainer: { alignItems: 'center', marginTop: Spacing.xxl },
  emptyText: { ...Typography.body, color: Colors.textSecondary, marginTop: Spacing.m },
});
