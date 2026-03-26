import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Camera, History, User, Bell } from 'lucide-react-native';
import { ReportScreen } from './screens/ReportScreen';
import { ReportHistoryScreen } from './screens/ReportHistoryScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { MyComplaintsScreen } from './screens/MyComplaintsScreen';
import { ParkingFinderScreen } from './screens/ParkingFinderScreen';
import { CarLocationScreen } from './screens/CarLocationScreen';
import { AdminPanelScreen } from './screens/AdminPanelScreen';
import { Colors, Spacing } from './theme';
import { supabase } from './services/supabaseClient';
import { useNavigation } from '@react-navigation/native';
import { TouchableOpacity, View } from 'react-native';
import { MessageSquareText, MapPin, Car, ShieldCheck } from 'lucide-react-native';

const Tab = createBottomTabNavigator();

export const MainTabNavigator = () => {
  const navigation = useNavigation<any>();
  const [role, setRole] = React.useState<string | null>(null);

  React.useEffect(() => {
    const checkRole = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setRole(user.user_metadata?.role || null);
        
        // Hardcoded admin check
        if (user.email === 'admin@bilhiz.com') {
          setIsAdmin(true);
          return;
        }

        // Database admin check (for promoted users)
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .single();
        
        setIsAdmin(!!profile?.is_admin);
      }
    };
    checkRole();
  }, []);

  const [isAdmin, setIsAdmin] = React.useState(false);

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        headerRight: () => role === 'owner' ? (
          <TouchableOpacity 
            onPress={() => navigation.navigate('MyComplaints')}
            style={{ marginRight: Spacing.m }}
          >
            <Bell color={Colors.primary} size={24} />
          </TouchableOpacity>
        ) : null,
        tabBarStyle: {
          paddingBottom: 5,
          height: 60,
        },
        headerStyle: {
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: Colors.border,
        },
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen 
        name="Report" 
        component={ReportScreen} 
        options={{
          tabBarLabel: 'Raporla',
          headerTitle: 'Hatalı Park Bildir',
          tabBarIcon: ({ color, size }) => <Camera color={color} size={size} />,
        }}
      />
      {role === 'owner' && (
        <Tab.Screen 
          name="MyComplaintsTab" 
          component={MyComplaintsScreen} 
          options={{
            tabBarLabel: 'Şikayetler',
            headerTitle: 'Gelen Şikayetler',
            tabBarIcon: ({ color, size }) => <MessageSquareText color={color} size={size} />,
          }}
        />
      )}
      <Tab.Screen 
        name="Parking" 
        component={ParkingFinderScreen} 
        options={{
          tabBarLabel: 'Otoparklar',
          headerTitle: 'En Yakın Otopark',
          tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="CarLocation" 
        component={CarLocationScreen} 
        options={{
          tabBarLabel: 'Aracım',
          headerTitle: 'Aracım Nerede?',
          tabBarIcon: ({ color, size }) => <Car color={color} size={size} />,
        }}
      />
      {isAdmin && (
        <Tab.Screen 
          name="Admin" 
          component={AdminPanelScreen} 
          options={{
            tabBarLabel: 'Yönetim',
            headerTitle: 'Admin Paneli',
            tabBarIcon: ({ color, size }) => <ShieldCheck color={color} size={size} />,
          }}
        />
      )}
      <Tab.Screen 
        name="History" 
        component={ReportHistoryScreen} 
        options={{
          tabBarLabel: 'Geçmiş',
          headerTitle: 'Raporlarım',
          tabBarIcon: ({ color, size }) => <History color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          tabBarLabel: 'Profil',
          headerTitle: 'Profilim',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
};
