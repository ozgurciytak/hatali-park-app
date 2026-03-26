import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, Image, TouchableOpacity, 
  ScrollView, Modal, FlatList 
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, X, ChevronDown, Check } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../theme';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import Toast from 'react-native-toast-message';
import { DatabaseService } from '../services/DatabaseService';
import { supabase } from '../services/supabaseClient';
import { AdBanner } from '../components/AdBanner';

const IHLAL_NEDENLERI = [
  'Engelli yeri işgali',
  'Kaldırım işgali',
  'Yangın musluğu önü',
  'Geçiş yolu kapatma',
  'Sarı çizgi ihlali',
  'Dur/Durak yasağı',
  'Özel mülk işgali',
  'Çift park',
  'Diğer',
];

const IHLAL_KONULARI = [
  'Trafik güvenliği',
  'Yaya erişim engeli',
  'Engelli erişim engeli',
  'İtfaiye erişim engeli',
  'Acil araç erişim engeli',
  'Çevre düzeni ihlali',
  'Özel mülkiyet ihlali',
  'Diğer',
];

interface SelectModalProps {
  visible: boolean;
  title: string;
  options: string[];
  selected: string;
  onSelect: (val: string) => void;
  onClose: () => void;
}

const SelectModal = ({ visible, title, options, selected, onSelect, onClose }: SelectModalProps) => (
  <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={modalStyles.overlay}>
      <View style={modalStyles.sheet}>
        <View style={modalStyles.header}>
          <Text style={modalStyles.title}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <X color={Colors.textSecondary} size={22} />
          </TouchableOpacity>
        </View>
        <FlatList
          data={options}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[modalStyles.option, selected === item && modalStyles.optionSelected]}
              onPress={() => { onSelect(item); onClose(); }}
            >
              <Text style={[modalStyles.optionText, selected === item && modalStyles.optionTextSelected]}>
                {item}
              </Text>
              {selected === item && <Check size={18} color={Colors.primary} />}
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  </Modal>
);

export const ReportScreen = ({ navigation }: any) => {
  const [plate, setPlate] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Türk plaka formatı: "34 ABC 123" veya "34 A 1234"
  const formatPlate = (raw: string) => {
    const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (clean.length === 0) return '';
    
    // İlk 2 karakter: Şehir kodu (sadece rakam)
    let city = clean.slice(0, 2).replace(/[^0-9]/g, '');
    
    // Harfler (2. karakterden sonraki ilk 1-3 karakter harf olmalı)
    let remaining = clean.slice(city.length);
    let letters = '';
    let i = 0;
    while (i < remaining.length && i < 3 && /[A-Z]/.test(remaining[i])) {
      letters += remaining[i];
      i++;
    }
    
    // Rakamlar (Harflerden sonrakiler)
    let nums = remaining.slice(letters.length).replace(/[^0-9]/g, '').slice(0, 4);
    
    let result = city;
    if (letters) result += ' ' + letters;
    if (nums) result += ' ' + nums;
    return result.trim();
  };
  const [ihlalNedeni, setIhlalNedeni] = useState('');
  const [ihlalKonusu, setIhlalKonusu] = useState('');
  const [showNedenModal, setShowNedenModal] = useState(false);
  const [showKonuModal, setShowKonuModal] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Toast.show({
        type: 'error',
        text1: 'İzin Gerekli',
        text2: 'Fotoğraf çekmek için kamera iznine ihtiyaç var.',
      });
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'] as any,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleReport = async () => {
    if (!plate || !image) {
      Toast.show({ type: 'error', text1: 'Eksik Bilgi', text2: 'Lütfen plaka girin ve fotoğraf çekin.' });
      return;
    }
    if (!ihlalNedeni) {
      Toast.show({ type: 'error', text1: 'Eksik Bilgi', text2: 'Lütfen ihlal nedenini seçin.' });
      return;
    }
    if (!ihlalKonusu) {
      Toast.show({ type: 'error', text1: 'Eksik Bilgi', text2: 'Lütfen ihlal konusunu seçin.' });
      return;
    }

    // Aynı plakadan aktif rapor kontrolü
    const { exists } = await DatabaseService.checkDuplicatePlate(plate);
    if (exists) {
      Toast.show({ type: 'error', text1: 'Mevcut Rapor Var', text2: `${plate} plakalı araç için zaten aktif bir bildirim mevcut.` });
      return;
    }

    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('Kullanıcı bulunamadı.');

      const fileName = `report_${Date.now()}.jpg`;
      const { publicUrl, error: uploadError } = await DatabaseService.uploadPhoto(image, fileName);
      if (uploadError) throw uploadError;

      const { error: dbError } = await DatabaseService.submitReport({
        reporter_id: userData.user.id,
        plate_number: plate,
        photo_url: publicUrl || '',
        status: 'pending',
        ihlal_nedeni: ihlalNedeni,
        ihlal_konusu: ihlalKonusu,
        owner_phone: ownerPhone || undefined,
      });

      if (dbError) throw dbError;

      Toast.show({ type: 'success', text1: 'Rapor Gönderildi', text2: 'Araç sahibine bildirim yapıldı.' });
      setPlate('');
      setOwnerPhone('');
      setImage(null);
      setIhlalNedeni('');
      setIhlalKonusu('');
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Hata', text2: error.message || 'Bir sorun oluştu.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Hatalı Park Bildir</Text>
      <Text style={styles.description}>
        Plaka bilgisini girin, ihlal nedenini ve konusunu seçin, aracın fotoğrafını çekin.
      </Text>

      <AdBanner />

      {/* Fotoğraf */}
      <View style={styles.imageSection}>
        {image ? (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: image }} style={styles.imagePreview} />
            <TouchableOpacity style={styles.removeImage} onPress={() => setImage(null)}>
              <X color="#FFF" size={20} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.imagePlaceholder} onPress={pickImage}>
            <Camera color={Colors.primary} size={40} />
            <Text style={styles.imagePlaceholderText}>Fotoğraf Çek</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Plaka */}
      <Input
        label="Araç Plakası"
        value={plate}
        onChangeText={(text) => setPlate(formatPlate(text))}
        placeholder="34 FB 1907"
        autoCapitalize="characters"
        maxLength={12}
      />

      {/* Araç Sahibi Telefonu */}
      <Input
        label="Araç Sahibinin Telefonu (İsteğe Bağlı)"
        value={ownerPhone}
        onChangeText={setOwnerPhone}
        placeholder="05XX XXX XX XX"
        keyboardType="phone-pad"
      />

      {/* İhlal Nedeni */}
      <Text style={styles.selectLabel}>İhlal Nedeni</Text>
      <TouchableOpacity style={styles.selectBox} onPress={() => setShowNedenModal(true)}>
        <Text style={[styles.selectText, !ihlalNedeni && styles.selectPlaceholder]}>
          {ihlalNedeni || 'Seçiniz...'}
        </Text>
        <ChevronDown color={Colors.textSecondary} size={20} />
      </TouchableOpacity>

      {/* İhlal Konusu */}
      <Text style={styles.selectLabel}>İhlal Konusu</Text>
      <TouchableOpacity style={styles.selectBox} onPress={() => setShowKonuModal(true)}>
        <Text style={[styles.selectText, !ihlalKonusu && styles.selectPlaceholder]}>
          {ihlalKonusu || 'Seçiniz...'}
        </Text>
        <ChevronDown color={Colors.textSecondary} size={20} />
      </TouchableOpacity>

      <Button 
        title="Bildirimi Gönder" 
        onPress={handleReport} 
        loading={loading}
        style={styles.submitButton}
      />
      <Button 
        title="Bana Gelen Şikayetler" 
        onPress={() => (navigation as any).navigate('MyComplaints')} 
        variant="outline"
        style={styles.historyButton}
      />

      <SelectModal
        visible={showNedenModal}
        title="İhlal Nedeni Seçin"
        options={IHLAL_NEDENLERI}
        selected={ihlalNedeni}
        onSelect={setIhlalNedeni}
        onClose={() => setShowNedenModal(false)}
      />
      <SelectModal
        visible={showKonuModal}
        title="İhlal Konusu Seçin"
        options={IHLAL_KONULARI}
        selected={ihlalKonusu}
        onSelect={setIhlalKonusu}
        onClose={() => setShowKonuModal(false)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: Spacing.l, backgroundColor: Colors.background, flexGrow: 1 },
  title: { ...Typography.h2, color: Colors.text, marginBottom: Spacing.s },
  description: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.xl },
  imageSection: { marginBottom: Spacing.l, alignItems: 'center' },
  imagePlaceholder: {
    width: '100%', height: 200, backgroundColor: Colors.surface,
    borderRadius: 16, borderWidth: 2, borderColor: Colors.border,
    borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center',
  },
  imagePlaceholderText: { ...Typography.caption, marginTop: Spacing.s, color: Colors.primary, fontWeight: '600' },
  imagePreviewContainer: { width: '100%', height: 200, borderRadius: 16, overflow: 'hidden', position: 'relative' },
  imagePreview: { width: '100%', height: '100%' },
  removeImage: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 12, padding: 4 },
  selectLabel: { ...Typography.body, fontFamily: 'Outfit-SemiBold', marginBottom: Spacing.xs, marginTop: Spacing.s, color: Colors.text },
  selectBox: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 12, paddingHorizontal: Spacing.m, paddingVertical: 14, marginBottom: Spacing.m,
  },
  selectText: { ...Typography.body, color: Colors.text },
  selectPlaceholder: { color: Colors.textSecondary },
  submitButton: { marginTop: Spacing.m },
  historyButton: { marginTop: Spacing.s, marginBottom: Spacing.xl },
});

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '70%', paddingBottom: Spacing.xxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.l, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title: { ...Typography.h2, fontSize: 18 },
  option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.l, paddingVertical: Spacing.m, borderBottomWidth: 1, borderBottomColor: Colors.border },
  optionSelected: { backgroundColor: Colors.primary + '10' },
  optionText: { ...Typography.body, color: Colors.text },
  optionTextSelected: { color: Colors.primary, fontFamily: 'Outfit-SemiBold' },
});
