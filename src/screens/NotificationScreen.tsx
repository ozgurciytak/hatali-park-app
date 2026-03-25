import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Colors, Spacing, Typography } from '../theme';
import { Button } from '../components/Button';
import { DatabaseService, ParkingReport } from '../services/DatabaseService';
import { supabase } from '../services/supabaseClient';
import Toast from 'react-native-toast-message';

const DURATIONS = [5, 10, 15, 20, 30];

export const NotificationScreen = ({ route, navigation }: any) => {
  const initialReport = route.params?.report;
  const [report, setReport] = useState<ParkingReport | null>(initialReport);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserRole(data.user?.user_metadata?.role || null);
    });

    if (initialReport?.id) {
      const channel = supabase
        .channel(`report_detail_${initialReport.id}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'parking_reports',
            filter: `id=eq.${initialReport.id}`,
          },
          (payload) => {
            console.log('Rapor güncellendi (Realtime):', payload.new);
            setReport(payload.new as ParkingReport);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [initialReport?.id]);

  const calculateRemainingSeconds = () => {
    if (!report) return 0;
    
    try {
      // Başlangıç zamanı ve süreyi belirle
      const startTimeStr = report.eta_updated_at || report.created_at;
      const durationMins = report.owner_eta || 15;
      
      if (!startTimeStr) return durationMins * 60;

      const startTimeMs = Date.parse(startTimeStr);
      const nowMs = Date.now();
      
      if (isNaN(startTimeMs)) return durationMins * 60;

      // Bitiş zamanı = Başlangıç + (Süre * 60 * 1000)
      const deadlineMs = startTimeMs + (durationMins * 60 * 1000);
      
      // Kalan = Bitiş - Şimdi
      const remainingMs = deadlineMs - nowMs;
      
      return remainingMs > 0 ? Math.floor(remainingMs / 1000) : 0;
    } catch (e) {
      console.error('Süre hesaplama hatası:', e);
      return 0;
    }
  };

  useEffect(() => {
    // İlk hesaplama
    setTimeLeft(calculateRemainingSeconds());

    const timer = setInterval(() => {
      setTimeLeft(calculateRemainingSeconds());
    }, 1000);

    return () => clearInterval(timer);
  }, [report]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    if (selectedDuration === null) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Lütfen bir süre seçin.' });
      return;
    }

    if (!report?.id) {
      console.error('Rapor ID bulunamadı:', report);
      Toast.show({ type: 'error', text1: 'Sistem Hatası', text2: 'Rapor ID eksik. Lütfen sayfayı yenileyip tekrar deneyin.' });
      return;
    }

    setLoading(true);
    try {
      const { error } = await DatabaseService.updateReportEta(report.id, selectedDuration);
      if (error) throw error;

      Toast.show({ 
        type: 'success', 
        text1: 'Bilgi İletildi', 
        text2: `${selectedDuration} dakika içinde geleceğiniz bildirildi.` 
      });
      navigation.goBack();
    } catch (error: any) {
      console.error('Süre bildirme hatası:', error);
      let errorMsg = error.message || JSON.stringify(error);
      
      // Eğer sütun yoksa kullanıcıya SQL önerisi sunalım
      if (errorMsg.includes('column') || errorMsg.includes('owner_eta')) {
        errorMsg = 'Veritabanında "owner_eta" sütunu eksik. Lütfen SQL güncelleyiciyi çalıştırın.';
      } else if (errorMsg.includes('policy')) {
        errorMsg = 'Güncelleme yetkisi yok (RLS).';
      }

      Toast.show({ 
        type: 'error', 
        text1: 'Hata', 
        text2: errorMsg
      });
    } finally {
      setLoading(false);
    }
  };

  if (!report) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Rapor bilgisi bulunamadı.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>⚠️ Hatalı Park Bildirimi</Text>
        
        {report.photo_url && (
          <Image source={{ uri: report.photo_url }} style={styles.reportImage} />
        )}

        <View style={styles.infoSection}>
          <Text style={styles.plateNumber}>Plaka: {report.plate_number}</Text>
          <Text style={styles.detail}>İhlal: {report.ihlal_nedeni}</Text>
          <Text style={styles.detail}>Konu: {report.ihlal_konusu}</Text>
        </View>

        <Text style={styles.message}>
          Aracınızın başkalarının geçişini engellediği bildirilmiştir. 
          Lütfen aracınızı uygun bir yere çekiniz.
        </Text>

        <View style={styles.timerContainer}>
          <Text style={styles.timerLabel}>
            {report?.owner_eta ? 'Araç Sahibinin Gelmesine Kalan Süre' : 'İhbarın İlk Bildirim Süresi'}
          </Text>
          <Text style={[styles.timer, timeLeft === 0 && styles.timerExpired]}>
            {timeLeft > 0 ? formatTime(timeLeft) : 'SÜRE DOLDU'}
          </Text>
        </View>

        {userRole === 'owner' && (
          <>
            <Text style={styles.durationTitle}>Kaç dakika içinde geliyorsunuz?</Text>
            <View style={styles.durationGrid}>
              {DURATIONS.map((min) => (
                <TouchableOpacity
                  key={min}
                  style={[
                    styles.durationButton,
                    selectedDuration === min && styles.durationButtonSelected
                  ]}
                  onPress={() => setSelectedDuration(min)}
                >
                  <Text style={[
                    styles.durationText,
                    selectedDuration === min && styles.durationTextSelected
                  ]}>
                    {min} dk
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button 
              title="Süreyi Bildir" 
              onPress={handleSubmit} 
              loading={loading}
              style={styles.submitButton}
            />
          </>
        )}

        {report?.owner_eta && (
          <View style={styles.etaInfo}>
            <Text style={styles.etaText}>Araç sahibi {report.owner_eta} dakika içinde geleceğini bildirdi.</Text>
          </View>
        )}

        <Text style={styles.warning}>
          Süre dolduğunda SMS ile bilgilendirme yapılacak ve Trafik Şube'ye raporlanacaktır.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.l,
    backgroundColor: Colors.background,
    flexGrow: 1,
  },
  card: {
    backgroundColor: Colors.surface,
    padding: Spacing.l,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    ...Typography.h2,
    color: Colors.error,
    marginBottom: Spacing.m,
    textAlign: 'center',
  },
  reportImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: Spacing.m,
  },
  infoSection: {
    backgroundColor: Colors.background,
    padding: Spacing.m,
    borderRadius: 12,
    marginBottom: Spacing.m,
  },
  plateNumber: {
    ...Typography.body,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 4,
  },
  detail: {
    ...Typography.body,
    color: Colors.text,
    fontSize: 14,
  },
  message: {
    ...Typography.body,
    marginBottom: Spacing.l,
    lineHeight: 22,
    textAlign: 'center',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  timerLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  timer: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.error,
  },
  timerExpired: {
    color: Colors.error,
    fontSize: 24,
    textTransform: 'uppercase',
  },
  durationTitle: {
    ...Typography.body,
    fontWeight: '600',
    marginBottom: Spacing.m,
    textAlign: 'center',
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: Spacing.l,
  },
  durationButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    minWidth: 70,
    alignItems: 'center',
  },
  durationButtonSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  durationText: {
    ...Typography.body,
    fontSize: 14,
    color: Colors.text,
  },
  durationTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },
  submitButton: {
    marginBottom: Spacing.m,
  },
  warning: {
    ...Typography.caption,
    textAlign: 'center',
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  etaInfo: {
    backgroundColor: Colors.success + '10',
    padding: Spacing.m,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.success,
    marginTop: Spacing.m,
  },
  etaText: {
    ...Typography.body,
    color: Colors.success,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
