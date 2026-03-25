import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Clock, CheckCircle, AlertTriangle, ShieldAlert } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';
import { Input } from '../components/Input';

const MOCK_REPORTS = [
  { id: '1', plate: '34 ABC 123', status: 'pending', time: '10:30', date: '13.03.2026' },
  { id: '2', plate: '06 XYZ 789', status: 'sms_sent', time: '09:15', date: '13.03.2026' },
  { id: '3', plate: '35 DEF 456', status: 'resolved', time: '08:45', date: '13.03.2026' },
  { id: '4', plate: '16 GHI 012', status: 'forwarded', time: '昨天', date: '12.03.2026' },
];

import { DatabaseService, ParkingReport } from '../services/DatabaseService';
import { supabase } from '../services/supabaseClient';
import { RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const StatusBadge = ({ status }: { status: string }) => {
  const config: any = {
    pending: { label: 'Bekliyor', color: Colors.primary, icon: Clock },
    notified: { label: 'Bildirildi', color: Colors.primaryDark, icon: Clock },
    sms_sent: { label: 'SMS Gönderildi', color: Colors.secondary, icon: AlertTriangle },
    resolved: { label: 'Çözüldü', color: Colors.success, icon: CheckCircle },
    forwarded_to_police: { label: 'Polise Bildirildi', color: Colors.error, icon: ShieldAlert },
  };

  const { label, color, icon: Icon } = config[status] || config.pending;

  return (
    <View style={[styles.badge, { backgroundColor: color + '20', borderColor: color }]}>
      <Icon size={14} color={color} />
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
};

export const ReportHistoryScreen = () => {
  const navigation = useNavigation<any>();
  const [search, setSearch] = React.useState('');
  const [reports, setReports] = React.useState<ParkingReport[]>([]);
  const [loading, setLoading] = React.useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (userData.user) {
        const { data, error } = await DatabaseService.getMyReports(userData.user.id);
        if (data) setReports(data as any);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchReports();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Rapor Geçmişi</Text>
        <Input
          label=""
          value={search}
          onChangeText={setSearch}
          placeholder="Plaka ile ara..."
        />
      </View>

      <FlatList
        data={reports.filter(r => r.plate_number.includes(search.toUpperCase()))}
        keyExtractor={(item) => item.id!}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchReports} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.reportCard}
            onPress={() => navigation.navigate('Notification', { report: item })}
          >
            <View style={styles.reportHeader}>
              <Text style={styles.plateText}>{item.plate_number}</Text>
              <StatusBadge status={item.status} />
            </View>
            <View style={styles.reportFooter}>
              <Text style={styles.dateText}>{new Date(item.created_at!).toLocaleDateString('tr-TR')} {new Date(item.created_at!).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</Text>
              <Text style={styles.detailLink}>Detayları Gör {'>'}</Text>
            </View>
          </TouchableOpacity>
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
  header: {
    padding: Spacing.l,
    paddingBottom: 0,
  },
  title: {
    ...Typography.h2,
    marginBottom: Spacing.m,
  },
  list: {
    padding: Spacing.l,
  },
  reportCard: {
    backgroundColor: Colors.surface,
    padding: Spacing.m,
    borderRadius: 16,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  plateText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.s,
  },
  dateText: {
    ...Typography.caption,
  },
  detailLink: {
    ...Typography.caption,
    color: Colors.primary,
    fontWeight: '600',
  },
});
