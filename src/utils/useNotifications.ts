import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { DatabaseService } from '../services/DatabaseService';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

export const useNotifications = () => {
  const navigation = useNavigation<any>();
  const [userMetadata, setUserMetadata] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUserMetadata(data.user.user_metadata);
      }
    };
    fetchUser();
  }, []);

  // Plate-specific notifications (for car owners)
  useEffect(() => {
    if (userMetadata?.role === 'owner') {
      let plate = userMetadata?.plate;
      if (!plate && userMetadata?.address?.startsWith('Araç: ')) {
        plate = userMetadata.address.replace('Araç: ', '');
      }

      if (plate) {
        const subscription = DatabaseService.subscribeToPlateReports(
          plate,
          (report) => {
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
      }
    }
  }, [userMetadata, navigation]);

  // General / Admin notifications
  useEffect(() => {
    const subPromise = DatabaseService.subscribeToGeneralNotifications((notif) => {
      let shouldShow = false;
      if (notif.type === 'bulk') shouldShow = true;
      else if (notif.type === 'region') {
        if (notif.province === userMetadata?.province && 
           (!notif.district || notif.district === userMetadata?.district)) {
          shouldShow = true;
        }
      } else if (notif.type === 'plate' && notif.target_id === userMetadata?.plate) {
        shouldShow = true;
      }

      if (shouldShow) {
        Toast.show({
          type: 'error',
          text1: `📢 ${notif.title}`,
          text2: notif.message,
          visibilityTime: 15000,
        });
      }
    });

    return () => {
      subPromise.then(sub => {
        if (sub) supabase.removeChannel(sub);
      });
    };
  }, [userMetadata]);

  // Admin Complaint notifications
  useEffect(() => {
    if (userMetadata?.role === 'admin') {
      const sub = supabase
        .channel('admin_complaints')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'complaints' },
          (payload) => {
            Toast.show({
              type: 'info',
              text1: '📩 Yeni Destek Talebi',
              text2: `${payload.new.user_name}: ${payload.new.subject}`,
              onPress: () => {
                navigation.navigate('AdminComplaints');
                Toast.hide();
              }
            });
          }
        )
        .subscribe();
      
      return () => { supabase.removeChannel(sub); };
    }
  }, [userMetadata, navigation]);
};
