import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { User, LogOut, Phone, Mail, ChevronRight } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';
import { AuthService } from '../services/AuthService';
import { supabase } from '../services/supabaseClient';
import Toast from 'react-native-toast-message';

export const ProfileScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUser(data.user);
        setProfile(data.user.user_metadata);
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    const { error } = await AuthService.signOut();
    if (error) {
      Toast.show({ type: 'error', text1: 'Sistem Hatası', text2: error.message });
    } else {
      navigation.replace('Login');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <User color={Colors.primary} size={40} />
        </View>
        <Text style={styles.name}>{profile?.full_name || 'Kullanıcı'}</Text>
        <Text style={styles.email}>{user?.email || ''}</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.menuItem}>
          <View style={styles.menuIconContainer}>
            <Mail color={Colors.primary} size={20} />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuLabel}>E-posta</Text>
            <Text style={styles.menuValue}>{profile?.email || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.menuItem}>
          <View style={styles.menuIconContainer}>
            <Phone color={Colors.primary} size={20} />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuLabel}>Telefon</Text>
            <Text style={styles.menuValue}>{profile?.phone_number || 'N/A'}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <LogOut color={Colors.error} size={20} />
        <Text style={styles.logoutText}>Çıkış Yap</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: Spacing.xl,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  name: {
    ...Typography.h2,
    marginBottom: Spacing.xs,
  },
  email: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.l,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.m,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  menuValue: {
    ...Typography.body,
    fontFamily: 'Outfit-SemiBold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: Spacing.xxl,
    marginHorizontal: Spacing.l,
    padding: Spacing.m,
    borderRadius: 12,
    backgroundColor: Colors.error + '10',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  logoutText: {
    ...Typography.body,
    color: Colors.error,
    marginLeft: Spacing.s,
    fontFamily: 'Outfit-SemiBold',
  },
});
