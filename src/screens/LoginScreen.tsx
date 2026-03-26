import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { Colors, Spacing, Typography } from '../theme';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

import Toast from 'react-native-toast-message';

import { AuthService } from '../services/AuthService';

export const LoginScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: 'error',
        text1: 'Hata',
        text2: 'E-posta ve şifre giriniz.',
      });
      return;
    }

    setLoading(true);
    const { data, error } = await AuthService.signIn(email, password);
    setLoading(false);

    if (error) {
      Toast.show({
        type: 'error',
        text1: 'Giriş Başarısız',
        text2: error.message,
      });
    } else {
      const role = data.user?.user_metadata?.role;
      console.log('User logged in with role:', role);

      Toast.show({
        type: 'success',
        text1: 'Hoş Geldiniz',
        text2: role === 'admin' ? 'Yönetici olarak giriş yapıldı.' : 'Başarıyla giriş yapıldı.',
      });
      navigation.navigate('Main');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Image 
            source={require('../assets/logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Hatalı Park Bildirimi</Text>
          <Text style={styles.subtitle}>Devam etmek için giriş yapın</Text>
        </View>

        <View style={styles.form}>
          <Input
            label="E-posta"
            value={email}
            onChangeText={setEmail}
            placeholder="ornek@mail.com"
          />
          <Input
            label="Şifre"
            value={password}
            onChangeText={setPassword}
            placeholder="********"
            secureTextEntry
          />
          <Button 
            title="Giriş Yap" 
            onPress={handleLogin} 
            loading={loading}
            style={styles.loginButton}
          />
          <Button 
            title="Hesabım Yok, Kayıt Ol" 
            onPress={() => navigation.navigate('Register')} 
            variant="outline"
            style={styles.registerButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.l,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: Spacing.m,
  },
  title: {
    ...Typography.h1,
    color: Colors.primary,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  form: {
    width: '100%',
  },
  loginButton: {
    marginTop: Spacing.m,
  },
  registerButton: {
    marginTop: Spacing.s,
  },
});
