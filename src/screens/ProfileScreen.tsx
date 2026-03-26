import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { User, LogOut, Phone, Mail, Settings, Save, X, MessageSquare } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';
import { AuthService } from '../services/AuthService';
import { DatabaseService } from '../services/DatabaseService';
import { supabase } from '../services/supabaseClient';
import { Input } from '../components/Input';
import { validateTCNo, validatePhone, validateEmail } from '../utils/validation';
import Toast from 'react-native-toast-message';

export const ProfileScreen = ({ navigation }: any) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [tcNo, setTcNo] = useState('');

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      setUser(data.user);
      const meta = data.user.user_metadata;
      setProfile(meta);
      setFullName(meta.full_name || '');
      setPhone(meta.phone_number || '');
      setTcNo(meta.tc_no || '');
    }
  };

  const handleUpdate = async () => {
    if (!fullName || !phone || !tcNo) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Lütfen tüm alanları doldurun.' });
      return;
    }

    if (!validatePhone(phone)) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Geçersiz telefon formatı.' });
      return;
    }

    if (!validateTCNo(tcNo)) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'TC Kimlik No geçersiz.' });
      return;
    }

    setLoading(true);
    const updates = {
      full_name: fullName,
      phone_number: phone,
      tc_no: tcNo,
    };

    const { error } = await DatabaseService.updateProfile(user.id, updates);
    setLoading(false);

    if (error) {
      Toast.show({ type: 'error', text1: 'Güncelleme Hatası', text2: error.message });
    } else {
      Toast.show({ type: 'success', text1: 'Başarılı', text2: 'Profiliniz güncellendi.' });
      setIsEditing(false);
      fetchUser();
    }
  };

  const handleLogout = async () => {
    const { error } = await AuthService.signOut();
    if (error) {
      Toast.show({ type: 'error', text1: 'Sistem Hatası', text2: error.message });
    } else {
      navigation.replace('Login');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <User color={Colors.primary} size={40} />
        </View>
        {!isEditing ? (
          <>
            <Text style={styles.name}>{profile?.full_name || 'Kullanıcı'}</Text>
            <Text style={styles.email}>{user?.email || ''}</Text>
          </>
        ) : (
          <Text style={styles.editTitle}>Profil Düzenle</Text>
        )}
      </View>

      <View style={styles.content}>
        {!isEditing ? (
          <>
            <View style={styles.section}>
              <View style={styles.menuItem}>
                <View style={styles.menuIconContainer}>
                  <Mail color={Colors.primary} size={20} />
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuLabel}>E-posta</Text>
                  <Text style={styles.menuValue}>{user?.email || 'N/A'}</Text>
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

              <View style={styles.menuItem}>
                <View style={styles.menuIconContainer}>
                  <User color={Colors.primary} size={20} />
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={styles.menuLabel}>TC Kimlik No</Text>
                  <Text style={styles.menuValue}>{profile?.tc_no || 'N/A'}</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.supportButton} onPress={() => navigation.navigate('UserComplaints')}>
              <MessageSquare color={Colors.secondary} size={20} />
              <Text style={styles.supportButtonText}>Destek Taleplerim</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(true)}>
              <Settings color={Colors.primary} size={20} />
              <Text style={styles.editButtonText}>Profili Düzenle</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.form}>
            <Input label="Ad Soyad" value={fullName} onChangeText={setFullName} />
            <Input label="Telefon" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Input label="TC Kimlik No" value={tcNo} onChangeText={setTcNo} keyboardType="numeric" maxLength={11} />
            
            <TouchableOpacity style={styles.saveButton} onPress={handleUpdate} disabled={loading}>
              {loading ? <ActivityIndicator color={Colors.white} /> : (
                <>
                  <Save color={Colors.white} size={20} />
                  <Text style={styles.saveButtonText}>Değişiklikleri Kaydet</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditing(false)}>
              <X color={Colors.textSecondary} size={20} />
              <Text style={styles.cancelButtonText}>İptal</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isEditing && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut color={Colors.error} size={20} />
            <Text style={styles.logoutText}>Çıkış Yap</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: Spacing.xl, alignItems: 'center', backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.m, borderWidth: 1, borderColor: Colors.border },
  name: { ...Typography.h2, marginBottom: Spacing.xs },
  email: { ...Typography.caption, color: Colors.textSecondary },
  editTitle: { ...Typography.h3, color: Colors.primary },
  content: { padding: Spacing.l },
  section: { marginBottom: Spacing.l },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.m, borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuIconContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.m, borderWidth: 1, borderColor: Colors.border },
  menuTextContainer: { flex: 1 },
  menuLabel: { ...Typography.caption, color: Colors.textSecondary },
  menuValue: { ...Typography.body, fontFamily: 'Outfit-SemiBold' },
  editButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.m, borderRadius: 12, backgroundColor: Colors.primary + '10', borderWidth: 1, borderColor: Colors.primary, marginBottom: Spacing.m },
  editButtonText: { ...Typography.body, color: Colors.primary, marginLeft: Spacing.s, fontWeight: 'bold' },
  supportButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.m, borderRadius: 12, backgroundColor: Colors.secondary + '10', borderWidth: 1, borderColor: Colors.secondary, marginBottom: Spacing.m },
  supportButtonText: { ...Typography.body, color: Colors.secondary, marginLeft: Spacing.s, fontWeight: 'bold' },
  form: { marginTop: Spacing.s },
  saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.m, borderRadius: 12, backgroundColor: Colors.primary, marginBottom: Spacing.m, height: 50 },
  saveButtonText: { ...Typography.body, color: Colors.white, marginLeft: Spacing.s, fontWeight: 'bold' },
  cancelButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.m, borderRadius: 12, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  cancelButtonText: { ...Typography.body, color: Colors.textSecondary, marginLeft: Spacing.s },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.xl, padding: Spacing.m, borderRadius: 12, backgroundColor: Colors.error + '10', borderWidth: 1, borderColor: Colors.error },
  logoutText: { ...Typography.body, color: Colors.error, marginLeft: Spacing.s, fontWeight: 'bold' },
});
