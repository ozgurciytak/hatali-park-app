# Hatalı Park Bildirimi Uygulaması - Çalıştırma Kılavuzu

Uygulamayı yerel cihazınızda veya bir emülatörde çalıştırmak için aşağıdaki adımları izleyin.

## Gereksinimler
- **Node.js**: (v16 veya üzeri tavsiye edilir)
- **Expo Go App**: Uygulamayı gerçek bir telefonda test etmek için App Store veya Play Store'dan indirin.

## Kurulum Adımları

1. **Bağımlılıkları Yükleyin:**
   Terminalde proje dizinine giderek gerekli paketleri yükleyin:
   ```bash
   npm install
   ```

2. **Supabase Yapılandırması (Kritik):**
   `src/services/supabaseClient.ts` dosyasındaki URL ve ANON_KEY değerlerinin kendi Supabase projenizle eşleştiğinden emin olun. 
   > [!IMPORTANT]
   > Gerçek bir test için Supabase üzerinde `parking_reports` tablosunun ve `parking-photos` storage bucket'ının oluşturulmuş olması gerekir.

3. **Uygulamayı Başlatın:**
   ```bash
   npx expo start
   ```

## Uygulama Nasıl Test Edilir?

- **QR Kod**: Terminalde çıkan QR kodu telefonunuzdaki **Expo Go** uygulamasıyla taratın.
- **Android/iOS**: Bilgisayarınızda bir emülatör yüklüyse `a` (Android) veya `i` (iOS) tuşlarına basarak başlatabilirsiniz.

## Kullanıcı Akışı
1. **Kayıt Ol**: "Hesabım Yok, Kayıt Ol" butonuna basarak yeni bir hesap oluşturun.
2. **Giriş**: Kayıt olduğunuz bilgilerle giriş yapın.
3. **Raporla**: Kamera butonuna basarak (emülatördeyseniz görsel seçerek) bir "hatalı park" raporu oluşturun.
4. **Geçmiş**: Raporunuzun veritabanına kaydedildiğini "Geçmiş" sekmesinden kontrol edin.
