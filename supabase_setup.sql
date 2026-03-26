-- 1. Profiles Tablosu ve Otomatik Senkronizasyon
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    phone_number TEXT,
    tc_no TEXT,
    province TEXT,
    district TEXT,
    neighborhood TEXT,
    address TEXT,
    plate TEXT,
    role TEXT,
    is_admin BOOLEAN DEFAULT FALSE,
    is_banned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

--auth.users tablosuna yeni bir kullanıcı eklendiğinde profiles tablosuna da ekleyen trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, phone_number, tc_no, address, role, plate, province, district, neighborhood, is_admin)
    VALUES (
        new.id, 
        new.email, 
        new.raw_user_meta_data->>'full_name',
        new.raw_user_meta_data->>'phone_number',
        new.raw_user_meta_data->>'tc_no',
        new.raw_user_meta_data->>'address',
        new.raw_user_meta_data->>'role',
        new.raw_user_meta_data->>'plate',
        new.raw_user_meta_data->>'province',
        new.raw_user_meta_data->>'district',
        new.raw_user_meta_data->>'neighborhood',
        new.email = 'admin@bilhiz.com'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Sütunların varlığını garanti et
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT FALSE;

-- 2. Reklamlar Tablosu
CREATE TABLE IF NOT EXISTS ads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    link TEXT,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Genel Bildirimler Tablosu (Admin Duyuruları)
CREATE TABLE IF NOT EXISTS general_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- 'bulk', 'region', 'plate'
    target_id TEXT, -- plaka veya user_id
    province TEXT,
    district TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Destek Talepleri (Şikayetler) Tablosu
CREATE TABLE IF NOT EXISTS complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id),
    user_name TEXT,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'open', -- 'open', 'closed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Destek Talebi Mesajları Table
CREATE TABLE IF NOT EXISTS complaint_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id UUID REFERENCES complaints(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES auth.users(id),
    sender_name TEXT,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS (Row Level Security) Ayarları (Basit Örnek)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Herkes kendi profilini görebilir" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Adminler tüm profilleri görebilir" ON profiles FOR ALL USING (
    (SELECT is_admin FROM profiles WHERE id = auth.uid()) = TRUE
);

ALTER TABLE ads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Herkes aktif reklamları görebilir" ON ads FOR SELECT USING (active = TRUE);
CREATE POLICY "Adminler reklamları yönetebilir" ON ads FOR ALL USING (
    (SELECT is_admin FROM profiles WHERE id = auth.uid()) = TRUE
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Kullanıcılar kendi taleplerini görebilir" ON complaints FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Adminler tüm talepleri görebilir" ON complaints FOR ALL USING (
    (SELECT is_admin FROM profiles WHERE id = auth.uid()) = TRUE
);

ALTER TABLE complaint_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "İlgili taraflar mesajları görebilir" ON complaint_messages FOR SELECT USING (
    auth.uid() = sender_id OR 
    (SELECT user_id FROM complaints WHERE id = complaint_id) = auth.uid() OR
    (SELECT is_admin FROM profiles WHERE id = auth.uid()) = TRUE
);
