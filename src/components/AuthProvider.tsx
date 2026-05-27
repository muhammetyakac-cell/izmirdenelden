"use client";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { getUser } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
      if (session?.user) {
        let profile = await getUser(session.user.id);
        
        // Eğer veritabanındaki 'users' tablosunda profil kaydı yoksa (örn: Google ile ilk kez giriş) otomatik oluşturalım
        // upsert kullanıyoruz: registerUser aynı anda insert yapmışsa çakışmayı önler
        if (!profile) {
          const name = session.user.user_metadata?.name || session.user.user_metadata?.full_name || "Kullanıcı";
          const email = session.user.email ?? "";
          
          try {
            await supabase.from("users").upsert(
              { id: session.user.id, name, email, created_at: Date.now() },
              { onConflict: "id", ignoreDuplicates: true }
            );
            // Tekrar çekmeyi deneyelim
            profile = await getUser(session.user.id);
          } catch (err) {
            console.error("Otomatik profil oluşturma hatası:", err);
          }
        }

        // Eğer hala profil bulunamadıysa (RLS veya bağlantı hatası durumunda) oturumu kaybetmemek için geçici veri tanımlayalım
        if (!profile) {
          profile = {
            id: session.user.id,
            email: session.user.email ?? "",
            name: session.user.user_metadata?.name || session.user.user_metadata?.full_name || "Kullanıcı",
            createdAt: Date.now(),
          };
        }

        setUser(profile);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, [setUser, setLoading]);

  return <>{children}</>;
}
