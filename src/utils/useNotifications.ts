import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { DatabaseService, ParkingReport } from '../services/DatabaseService';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

export const useNotifications = () => {
  const navigation = useNavigation<any>();
  const [userMetadata, setUserMetadata] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        console.log('Kullanıcı metadata:', data.user.user_metadata);
        setUserMetadata(data.user.user_metadata);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (userMetadata?.role === 'owner') {
      let plate = userMetadata?.plate;
      
      // Fallback: Metadata'da plate yoksa adresten çıkarmaya çalış (Eski hesaplar için)
      if (!plate && userMetadata?.address?.startsWith('Araç: ')) {
        plate = userMetadata.address.replace('Araç: ', '');
      }

      if (plate) {
        console.log(`Bildirimler dinleniyor: ${plate}`);
        
        const subscription = DatabaseService.subscribeToPlateReports(
          plate,
          (report) => {
            console.log('Yeni rapor alındı:', report);
            Toast.show({
              type: 'info',
              text1: '⚠️ Hatalı Park Bildirimi',
              text2: `${report.plate_number} plakalı aracınız için ihbar var!`,
              onPress: () => {
                navigation.navigate('Notification', { report });
                Toast.hide();
              },
              visibilityTime: 10000,
            });
          }
        );

        return () => {
          subscription.then(sub => {
            if (sub) supabase.removeChannel(sub);
          });
        };
      } else {
        console.log('Araç sahibi ama plaka bilgisi bulunamadı.');
      }
    }
  }, [userMetadata, navigation]);
};
