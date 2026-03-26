import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import Toast from 'react-native-toast-message';
import { Colors, Spacing, Typography } from '../theme';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { AuthService } from '../services/AuthService';
import { DatabaseService } from '../services/DatabaseService';

import { Select } from '../components/Select';
import { TURKISH_LOCATIONS, Province, District } from '../utils/locations';
import { validateTCNo, validatePhone, validateEmail } from '../utils/validation';

type Role = 'user' | 'owner';

export const RegisterScreen = ({ navigation }: any) => {
  const [role, setRole] = useState<Role>('user');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [tcNo, setTcNo] = useState('');
  const [address, setAddress] = useState('');
  const [plate, setPlate] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleRegister = async () => {
    const baseValid = fullName && email && password && phone && tcNo;
    const userValid = baseValid && address;
    const ownerValid = baseValid && plate;

    if (role === 'user' && (!userValid || !province || !district || !neighborhood)) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Lütfen tüm alanları (il, ilçe, mahalle dahil) doldurun.' });
      return;
    }
    if (role === 'owner' && (!ownerValid || !province || !district || !neighborhood)) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Lütfen tüm alanları (il, ilçe, mahalle dahil) doldurun.' });
      return;
    }

    if (!validateEmail(email)) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Geçersiz e-posta formatı.' });
      return;
    }

    if (!validatePhone(phone)) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'Geçersiz telefon formatı (05XX...).' });
      return;
    }

    if (!validateTCNo(tcNo)) {
      Toast.show({ type: 'error', text1: 'Hata', text2: 'TC Kimlik No geçersiz or yanlış formatta.' });
      return;
    }

    const { isBanned } = await DatabaseService.checkBannedInfo(email, phone, tcNo);
    if (isBanned) {
      Toast.show({ type: 'error', text1: 'Engellendiniz', text2: 'Bu bilgilere ait bir hesap sistem tarafından engellenmiştir. Yeni kayıt yapılamaz.' });
      return;
    }

    // Role owner ise plaka kontrolü
    if (role === 'owner') {
      const { available } = await DatabaseService.checkPlateAvailable(plate);
      if (!available) {
        Toast.show({ type: 'error', text1: 'Hata', text2: 'Bu plaka zaten bir başkası tarafından kaydedilmiş veya aktif ihbarı var.' });
        return;
      }
    }

    setLoading(true);
    const addressValue = role === 'user' ? address : `Araç: ${plate}`;
    const { error } = await AuthService.signUp(
      email,
      password,
      fullName,
      phone,
      tcNo,
      addressValue,
      role,
      role === 'owner' ? plate : undefined,
      province,
      district,
      neighborhood
    );
    setLoading(false);

    if (error) {
      Toast.show({ type: 'error', text1: 'Kayıt Hatası', text2: error.message });
    } else {
      Toast.show({ type: 'success', text1: 'Başarılı', text2: 'Kayıt olundu, lütfen giriş yapın.' });
      navigation.navigate('Login');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Yeni Hesap Oluştur</Text>

        {/* Rol Seçimi */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, role === 'user' && styles.tabActive]}
            onPress={() => setRole('user')}
          >
            <Text style={[styles.tabText, role === 'user' && styles.tabTextActive]}>
              🚨 Kullanıcı
            </Text>
            <Text style={[styles.tabSub, role === 'user' && styles.tabSubActive]}>
              İhbar yapan
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, role === 'owner' && styles.tabActive]}
            onPress={() => setRole('owner')}
          >
            <Text style={[styles.tabText, role === 'owner' && styles.tabTextActive]}>
              🚗 Araç Sahibi
            </Text>
            <Text style={[styles.tabSub, role === 'owner' && styles.tabSubActive]}>
              Araç sahibi
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Input label="Ad Soyad" value={fullName} onChangeText={setFullName} placeholder="John Doe" />
          <Input
            label="TC Kimlik Numarası"
            value={tcNo}
            onChangeText={setTcNo}
            placeholder="12345678901"
            keyboardType="numeric"
            maxLength={11}
          />
          <Input
            label="E-posta"
            value={email}
            onChangeText={setEmail}
            placeholder="ornek@mail.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Telefon"
            value={phone}
            onChangeText={setPhone}
            placeholder="05XX XXX XX XX"
            keyboardType="phone-pad"
          />

          <Select
            label="İl"
            value={province}
            placeholder="İl seçin"
            options={TURKISH_LOCATIONS}
            onSelect={(item) => {
              setProvince(item.name);
              setDistrict('');
              setNeighborhood('');
            }}
          />

          <Select
            label="İlçe"
            value={district}
            placeholder="İlçe seçin"
            disabled={!province}
            options={TURKISH_LOCATIONS.find((p) => p.name === province)?.districts || []}
            onSelect={(item) => {
              setDistrict(item.name);
              setNeighborhood('');
            }}
          />

          <Select
            label="Mahalle"
            value={neighborhood}
            placeholder="Mahalle seçin"
            disabled={!district}
            options={
              TURKISH_LOCATIONS.find((p) => p.name === province)
                ?.districts.find((d) => d.name === district)?.neighborhoods || []
            }
            onSelect={(item) => setNeighborhood(item.name)}
          />

          {/* Kullanıcıya özel alan */}
          {role === 'user' && (
            <Input
              label="Adres"
              value={address}
              onChangeText={setAddress}
              placeholder="Mahalle, Sokak, No, İlçe, İl"
              multiline
            />
          )}

          {/* Araç sahibine özel alan */}
          {role === 'owner' && (
            <Input
              label="Araç Plakası"
              value={plate}
              onChangeText={(t) => setPlate(formatPlate(t))}
              placeholder="34 FB 1907"
              autoCapitalize="characters"
              maxLength={12}
            />
          )}

          <Input
            label="Şifre"
            value={password}
            onChangeText={setPassword}
            placeholder="********"
            secureTextEntry
          />

          <Button title="Kayıt Ol" onPress={handleRegister} loading={loading} style={styles.registerButton} />
          <Button
            title="Zaten Hesabım Var"
            onPress={() => navigation.navigate('Login')}
            variant="outline"
            style={styles.loginButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { flexGrow: 1, padding: Spacing.l, paddingTop: Spacing.xl },
  title: { ...Typography.h1, color: Colors.primary, marginBottom: Spacing.l, textAlign: 'center' },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.l,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    ...Typography.body,
    fontFamily: 'Outfit-SemiBold',
    color: Colors.textSecondary,
  },
  tabTextActive: { color: Colors.white },
  tabSub: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  tabSubActive: { color: Colors.white + 'CC' },
  form: { width: '100%' },
  registerButton: { marginTop: Spacing.m },
  loginButton: { marginTop: Spacing.s },
});
