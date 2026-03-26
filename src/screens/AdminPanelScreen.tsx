import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Modal, ScrollView, Switch, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { Users, Send, MapPin, Plus, ShieldCheck, UserX, UserCheck, MessageCircle, Megaphone, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Spacing, Typography } from '../theme';
import { DatabaseService, Ad } from '../services/DatabaseService';
import { Button } from '../components/Button';
import { TURKISH_LOCATIONS } from '../utils/locations';
import { Select } from '../components/Select';
import Toast from 'react-native-toast-message';

export const AdminPanelScreen = ({ navigation }: any) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Notification Modal
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [notifType, setNotifType] = useState<'bulk' | 'region' | 'plate'>('bulk');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [targetProvince, setTargetProvince] = useState('');
  const [targetDistrict, setTargetDistrict] = useState('');
  const [targetPlate, setTargetPlate] = useState('');

  // Ad Management
  const [ads, setAds] = useState<Ad[]>([]);
  const [adModalVisible, setAdModalVisible] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [newAd, setNewAd] = useState<Ad>({
    title: '',
    description: '',
    image_url: '',
    link: '',
    active: true
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const { data: usersData } = await DatabaseService.getAllUsers();
      const { data: adsData } = await DatabaseService.getAds();
      if (usersData) setUsers(usersData);
      if (adsData) setAds(adsData as Ad[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePromote = async (userId: string, name: string) => {
    Alert.alert('Yönetici Atama', `${name} isimli kullanıcıyı yönetici yapmak istiyor musunuz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Evet', onPress: async () => {
        const { error } = await DatabaseService.promoteToAdmin(userId);
        if (error) Toast.show({ type: 'error', text1: 'Hata', text2: error.message });
        else { Toast.show({ type: 'success', text1: 'Başarılı', text2: `${name} artık yönetici.` }); fetchInitialData(); }
      }}
    ]);
  };

  const handleBan = async (userId: string, name: string) => {
    Alert.alert('Kullanıcıyı Engelle', `${name} isimli kullanıcıyı engellemek istiyor musunuz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Engelle', style: 'destructive', onPress: async () => {
        const { error } = await DatabaseService.banUser(userId);
        if (error) Toast.show({ type: 'error', text1: 'Hata', text2: error.message });
        else { Toast.show({ type: 'success', text1: 'Başarılı', text2: 'Kullanıcı engellendi.' }); fetchInitialData(); }
      }}
    ]);
  };

  const handleUnban = async (userId: string, name: string) => {
    Alert.alert('Engeli Kaldır', `${name} isimli kullanıcının engelini kaldırmak istiyor musunuz?`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Engeli Kaldır', onPress: async () => {
        const { error } = await DatabaseService.unbanUser(userId);
        if (error) Toast.show({ type: 'error', text1: 'Hata', text2: error.message });
        else { Toast.show({ type: 'success', text1: 'Başarılı', text2: 'Kullanıcının engeli kaldırıldı.' }); fetchInitialData(); }
      }}
    ]);
  };

  const handleSendNotification = async () => {
    if (!notifTitle || !notifMessage) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Lütfen başlık ve mesajı doldurun.' });
      return;
    }
    await DatabaseService.sendGeneralNotification({
      title: notifTitle,
      message: notifMessage,
      type: notifType,
      target_id: notifType === 'plate' ? targetPlate : undefined,
      province: notifType === 'region' ? targetProvince : undefined,
      district: notifType === 'region' ? targetDistrict : undefined,
    });
    Toast.show({ type: 'success', text1: 'Bildirim Gönderildi' });
    setNotifModalVisible(false);
    resetNotifForm();
  };

  const resetNotifForm = () => {
    setNotifTitle(''); setNotifMessage(''); setTargetProvince(''); setTargetDistrict(''); setTargetPlate('');
  };

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 2 * 1024 * 1024) {
        Toast.show({ type: 'error', text1: 'Hata', text2: 'Resim boyutu 2MB üzerinde olamaz.' });
        return;
      }
      setSelectedImage(asset.uri);
    }
  };

  const handleSaveAd = async () => {
    if (!newAd.title || !selectedImage) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Lütfen başlık ve görsel seçin.' });
      return;
    }
    setUploading(true);
    const fileName = `ad_${Date.now()}.jpg`;
    const { publicUrl, error: uploadError } = await DatabaseService.uploadAdImage(selectedImage, fileName);
    if (uploadError) {
      Toast.show({ type: 'error', text1: 'Yükleme Hatası', text2: uploadError.message });
      setUploading(false);
      return;
    }
    const { error } = await DatabaseService.saveAd({ ...newAd, image_url: publicUrl! });
    setUploading(false);
    if (error) Toast.show({ type: 'error', text1: 'Hata', text2: error.message });
    else {
      Toast.show({ type: 'success', text1: 'Başarılı', text2: 'Reklam kaydedildi.' });
      setAdModalVisible(false); setSelectedImage(null); fetchInitialData();
    }
  };

  const renderUser = (item: any) => (
    <View key={item.id} style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.full_name}</Text>
        <Text style={styles.userMeta}>{item.email} | {item.phone_number}</Text>
        <Text style={styles.userRegion}>{item.province} / {item.district}</Text>
        {item.plate && <Text style={styles.userPlate}>Plaka: {item.plate}</Text>}
      </View>
      <View style={styles.userActions}>
        <TouchableOpacity style={styles.actionIcon} onPress={() => { setNotifType(item.plate ? 'plate' : 'bulk'); if(item.plate) setTargetPlate(item.plate); setNotifModalVisible(true); }}>
          <Send size={18} color={Colors.primary} />
        </TouchableOpacity>
        {!item.is_admin && (
          <TouchableOpacity style={styles.actionIcon} onPress={() => handlePromote(item.id, item.full_name)}>
            <ShieldCheck size={18} color={Colors.success} />
          </TouchableOpacity>
        )}
        {!item.is_admin && (
          <TouchableOpacity style={styles.actionIcon} onPress={() => item.is_banned ? handleUnban(item.id, item.full_name) : handleBan(item.id, item.full_name)}>
            {item.is_banned ? <UserCheck size={18} color={Colors.success} /> : <UserX size={18} color={Colors.error} />}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Megaphone size={24} color={Colors.primary} />
        <Text style={styles.headerTitle}>Yönetim Paneli</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionItem} onPress={() => { setNotifType('bulk'); setNotifModalVisible(true); }}>
              <Send size={24} color={Colors.white} /><Text style={styles.actionText}>Toplu Bildirim</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionItem, { backgroundColor: Colors.secondary }]} onPress={() => { setNotifType('region'); setNotifModalVisible(true); }}>
              <MapPin size={24} color={Colors.white} /><Text style={styles.actionText}>Bölge Bildirimi</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionItem, { backgroundColor: Colors.success }]} onPress={() => setAdModalVisible(true)}>
              <Plus size={24} color={Colors.white} /><Text style={styles.actionText}>Reklam Ekle</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionItem, { backgroundColor: Colors.primaryDark }]} onPress={() => navigation.navigate('AdminComplaints')}>
              <MessageCircle size={24} color={Colors.white} /><Text style={styles.actionText}>Şikayetler</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.section}>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Kayıtlı Kişiler ({users.length})</Text></View>
          {loading ? <ActivityIndicator color={Colors.primary} /> : users.map(user => renderUser(user))}
        </View>
      </ScrollView>
      <Modal visible={adModalVisible} animationType="slide">
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Yeni Reklam Ekle</Text>
          <TextInput style={styles.modalInput} placeholder="Reklam Başlığı" value={newAd.title} onChangeText={(t) => setNewAd({...newAd, title: t})} />
          <TextInput style={[styles.modalInput, { height: 60 }]} placeholder="Açıklama" value={newAd.description} onChangeText={(t) => setNewAd({...newAd, description: t})} multiline />
          <View style={styles.imagePickerSection}>
            <Text style={styles.imageLabel}>Reklam Görseli (1080x360 önerilir, Maks 2MB)</Text>
            <TouchableOpacity style={styles.imagePickerBtn} onPress={handlePickImage}>
              {selectedImage ? <Text style={styles.imagePickerText}>Görsel Seçildi</Text> : <><ImageIcon size={20} color={Colors.primary} /><Text style={styles.imagePickerText}>Görsel Yükle</Text></>}
            </TouchableOpacity>
          </View>
          <TextInput style={styles.modalInput} placeholder="Link (Opsiyonel)" value={newAd.link} onChangeText={(t) => setNewAd({...newAd, link: t})} />
          <View style={styles.switchRow}><Text>Aktif mi?</Text><Switch value={newAd.active} onValueChange={(v) => setNewAd({...newAd, active: v})} /></View>
          <Button title={uploading ? "Yükleniyor..." : "Kaydet"} onPress={handleSaveAd} disabled={uploading} style={styles.modalBtn} />
          <Button title="İptal" onPress={() => { setAdModalVisible(false); setSelectedImage(null); }} variant="outline" />
        </View>
      </Modal>
      <Modal visible={notifModalVisible} animationType="slide">
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Bildirim Gönder</Text>
          <ScrollView>
            {notifType === 'region' && (
              <><Select label="İl" value={targetProvince} options={TURKISH_LOCATIONS} onSelect={(i) => setTargetProvince(i.name)} />
                <Select label="İlçe" value={targetDistrict} disabled={!targetProvince} options={TURKISH_LOCATIONS.find(p => p.name === targetProvince)?.districts || []} onSelect={(i) => setTargetDistrict(i.name)} /></>
            )}
            <TextInput style={styles.modalInput} placeholder="Başlık" value={notifTitle} onChangeText={setNotifTitle} />
            <TextInput style={[styles.modalInput, { height: 100 }]} placeholder="Mesaj..." value={notifMessage} onChangeText={setNotifMessage} multiline />
            <Button title="Gönder" onPress={handleSendNotification} style={styles.modalBtn} />
            <Button title="İptal" onPress={() => setNotifModalVisible(false)} variant="outline" />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: Spacing.l, backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerTitle: { ...Typography.h2, color: Colors.primary, marginLeft: Spacing.s },
  scrollContent: { padding: Spacing.l },
  section: { marginBottom: Spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.m },
  sectionTitle: { ...Typography.h3 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionItem: { width: '47%', backgroundColor: Colors.primary, borderRadius: 16, padding: Spacing.m, alignItems: 'center', justifyContent: 'center', height: 100 },
  actionText: { ...Typography.caption, color: Colors.white, textAlign: 'center', marginTop: 8, fontWeight: 'bold' },
  userCard: { backgroundColor: Colors.white, borderRadius: 12, padding: Spacing.m, marginBottom: Spacing.m, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  userInfo: { flex: 1 },
  userName: { ...Typography.body, fontWeight: 'bold' },
  userMeta: { ...Typography.caption, color: Colors.textSecondary },
  userRegion: { ...Typography.caption, color: Colors.textSecondary },
  userPlate: { ...Typography.caption, color: Colors.primary, fontWeight: 'bold' },
  userActions: { flexDirection: 'row', alignItems: 'center' },
  actionIcon: { padding: 6, marginLeft: 4, backgroundColor: Colors.surface, borderRadius: 8 },
  modalContent: { flex: 1, padding: Spacing.xl, backgroundColor: Colors.background },
  modalTitle: { ...Typography.h2, color: Colors.primary, marginBottom: 24 },
  modalInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: Spacing.m, marginBottom: Spacing.m, backgroundColor: Colors.white, ...Typography.body },
  modalBtn: { marginTop: Spacing.m, marginBottom: Spacing.s },
  imagePickerSection: { marginBottom: Spacing.m },
  imageLabel: { ...Typography.caption, color: Colors.textSecondary, marginBottom: 4 },
  imagePickerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.m, borderWidth: 1, borderColor: Colors.primary, borderStyle: 'dashed', borderRadius: 12 },
  imagePickerText: { color: Colors.primary, marginLeft: 8, fontWeight: 'bold' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.m },
});
