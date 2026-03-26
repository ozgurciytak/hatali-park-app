import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { NotificationScreen } from './screens/NotificationScreen';
import { MyComplaintsScreen } from './screens/MyComplaintsScreen';
import { ComplaintsScreen } from './screens/ComplaintsScreen';
import { ComplaintDetailScreen } from './screens/ComplaintDetailScreen';
import { MainTabNavigator } from './MainTabNavigator';
import { useNotifications } from './utils/useNotifications';

const Stack = createStackNavigator();

const NotificationListener = ({ children }: { children: React.ReactNode }) => {
  useNotifications();
  return <>{children}</>;
};

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <NotificationListener>
        <Stack.Navigator 
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen 
            name="MyComplaints" 
            component={MyComplaintsScreen} 
            options={{ 
              headerShown: true, 
              title: 'Gelen Şikayetler',
            }} 
          />
          <Stack.Screen 
            name="Notification" 
            component={NotificationScreen} 
            options={{ 
              headerShown: true, 
              title: 'Uyarı Bildirimi',
              presentation: 'modal'
            }} 
          />
          <Stack.Screen 
            name="AdminComplaints" 
            component={ComplaintsScreen} 
            options={{ 
              headerShown: true, 
              title: 'Gelen Şikayetler',
            }} 
          />
          <Stack.Screen 
            name="UserComplaints" 
            component={ComplaintsScreen} 
            options={{ 
              headerShown: true, 
              title: 'Destek Taleplerim',
            }} 
          />
          <Stack.Screen 
            name="ComplaintDetail" 
            component={ComplaintDetailScreen} 
            options={{ 
              headerShown: true, 
              title: 'Destek Detayı',
            }} 
          />
        </Stack.Navigator>
      </NotificationListener>
    </NavigationContainer>
  );
};
