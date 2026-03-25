import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Camera, History, User, Bell } from 'lucide-react-native';
import { ReportScreen } from './screens/ReportScreen';
import { ReportHistoryScreen } from './screens/ReportHistoryScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { MyComplaintsScreen } from './screens/MyComplaintsScreen';
import { Colors, Spacing } from './theme';
import { supabase } from './services/supabaseClient';
import { useNavigation } from '@react-navigation/native';
import { TouchableOpacity, View } from 'react-native';
import { MessageSquareText } from 'lucide-react-native';

const Tab = createBottomTabNavigator();

export const MainTabNavigator = () => {
  const navigation = useNavigation<any>();
  const [role, setRole] = React.useState<string | null>(null);

  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setRole(data.user?.user_metadata?.role || null);
    });
  }, []);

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
