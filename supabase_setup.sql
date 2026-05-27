-- ─── USERS TABLOSU İÇİN POLİTİKALAR ───────────────────────
-- users tablosunun RLS durumunu aktif edelim
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Select Politikası: Herkes profilleri görebilmeli (satıcı isimleri vb. için)
DROP POLICY IF EXISTS "Users can read all profiles" ON public.users;
CREATE POLICY "Users can read all profiles" ON public.users 
  FOR SELECT USING (true);

-- Insert Politikası: Üye olurken kendi profil kaydını oluşturabilmeli
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.users;
CREATE POLICY "Users can insert their own profile" ON public.users 
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Update Politikası: Kullanıcı sadece KENDİ profiline güncelleme yapabilmeli (Telefon, Avatar vb.)
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
CREATE POLICY "Users can update their own profile" ON public.users 
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);


-- ─── CHAT / MESSAGES SİSTEMİ TABLOSU ─────────────────────
-- Mesajlar tablosunu oluşturalım
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.listings(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  created_at BIGINT NOT NULL,
  is_read BOOLEAN DEFAULT false
);

-- messages tablosu RLS aktif edelim
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Mesaj Seçme Politikası: Kullanıcı sadece kendi gönderdiği veya aldığı mesajları okuyabilir
DROP POLICY IF EXISTS "Users can read their own messages" ON public.messages;
CREATE POLICY "Users can read their own messages" ON public.messages 
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Mesaj Gönderme Politikası: Kullanıcı sadece kendi adıyla (sender_id) mesaj ekleyebilir
DROP POLICY IF EXISTS "Users can send messages" ON public.messages;
CREATE POLICY "Users can send messages" ON public.messages 
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Mesaj Okundu İşaretleme Politikası: Alıcı olan kişi mesajı okundu (is_read = true) yapabilir
DROP POLICY IF EXISTS "Users can update message read status" ON public.messages;
CREATE POLICY "Users can update message read status" ON public.messages 
  FOR UPDATE USING (auth.uid() = receiver_id) WITH CHECK (auth.uid() = receiver_id);


-- ─── STORAGE (GÖRSEL YÜKLEME) AYARLARI ──────────────────
-- listing-images adında bir public bucket oluşturalım
INSERT INTO storage.buckets (id, name, public)
VALUES ('listing-images', 'listing-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS politikaları (Herkes okuyabilsin, üyeler yükleyip silebilsin)
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access" ON storage.objects
  FOR SELECT USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "Authenticated Users Can Upload" ON storage.objects;
CREATE POLICY "Authenticated Users Can Upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'listing-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated Users Can Delete Own" ON storage.objects;
CREATE POLICY "Authenticated Users Can Delete Own" ON storage.objects
  FOR DELETE USING (bucket_id = 'listing-images' AND auth.role() = 'authenticated');
