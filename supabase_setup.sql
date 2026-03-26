-- 1. Profiles Tablosu Güncellemesi
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tc_no TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS province TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS neighborhood TEXT;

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
