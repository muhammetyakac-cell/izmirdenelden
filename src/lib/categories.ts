import { Category } from "@/types";

export const CATEGORIES: Category[] = [
  {
    name: "Elektronik & Teknoloji",
    slug: "elektronik",
    icon: "💻",
    sub: [
      { name: "Telefon & Tablet", slug: "telefon-tablet" },
      { name: "Bilgisayar & Laptop", slug: "bilgisayar" },
      { name: "TV & Ses Sistemleri", slug: "tv-ses" },
      { name: "Oyun & Konsol", slug: "oyun-konsol" },
      { name: "Fotoğraf & Kamera", slug: "kamera" },
      { name: "Beyaz Eşya", slug: "beyaz-esya" },
      { name: "Küçük Ev Aletleri", slug: "kucuk-ev-aletleri" },
    ],
  },
  {
    name: "Giyim & Moda",
    slug: "giyim",
    icon: "👗",
    sub: [
      { name: "Kadın Giyim", slug: "kadin-giyim" },
      { name: "Erkek Giyim", slug: "erkek-giyim" },
      { name: "Çocuk Giyim", slug: "cocuk-giyim" },
      { name: "Ayakkabı & Çanta", slug: "ayakkabi-canta" },
      { name: "Saat & Takı & Aksesuar", slug: "saat-taki" },
    ],
  },
  {
    name: "Ev & Yaşam",
    slug: "ev-yasam",
    icon: "🏠",
    sub: [
      { name: "Mobilya", slug: "mobilya" },
      { name: "Dekorasyon", slug: "dekorasyon" },
      { name: "Aydınlatma", slug: "aydinlatma" },
      { name: "Mutfak & Yemek", slug: "mutfak" },
      { name: "Bahçe & Balkon", slug: "bahce-balkon" },
      { name: "Temizlik & Bakım", slug: "temizlik" },
    ],
  },
  {
    name: "Araç & Vasıta",
    slug: "arac-vasita",
    icon: "🚗",
    sub: [
      { name: "Otomobil Aksesuar", slug: "otomobil-aksesuar" },
      { name: "Motosiklet & Scooter", slug: "motosiklet" },
      { name: "Bisiklet", slug: "bisiklet" },
      { name: "Elektrikli Araç", slug: "elektrikli-arac" },
    ],
  },
  {
    name: "Spor & Outdoor",
    slug: "spor",
    icon: "⚽",
    sub: [
      { name: "Spor Ekipmanları", slug: "spor-ekipman" },
      { name: "Kamp & Doğa", slug: "kamp-doga" },
      { name: "Fitness & Gym", slug: "fitness" },
      { name: "Su Sporları", slug: "su-sporlari" },
      { name: "Bisiklet & Paten", slug: "bisiklet-paten" },
    ],
  },
  {
    name: "Kitap, Müzik & Hobi",
    slug: "kitap-muzik-hobi",
    icon: "📚",
    sub: [
      { name: "Kitap & Dergi", slug: "kitap-dergi" },
      { name: "Müzik Aleti", slug: "muzik-aleti" },
      { name: "Film & Müzik", slug: "film-muzik" },
      { name: "Koleksiyon & Antika", slug: "koleksiyon" },
      { name: "Oyuncak & Oyun", slug: "oyuncak" },
      { name: "El İşi & Sanat", slug: "el-isi-sanat" },
    ],
  },
  {
    name: "Anne & Çocuk",
    slug: "anne-cocuk",
    icon: "👶",
    sub: [
      { name: "Bebek Bakım", slug: "bebek-bakim" },
      { name: "Çocuk Oyuncak", slug: "cocuk-oyuncak" },
      { name: "Çocuk Arabası", slug: "cocuk-arabasi" },
      { name: "Çocuk Mobilyası", slug: "cocuk-mobilyasi" },
    ],
  },
  {
    name: "Eğitim & Ofis",
    slug: "egitim-ofis",
    icon: "🎓",
    sub: [
      { name: "Ders Kitabı", slug: "ders-kitabi" },
      { name: "Kırtasiye & Ofis", slug: "kirtasiye" },
      { name: "Müzik & Dil Eğitimi", slug: "muzik-dil" },
    ],
  },
  {
    name: "Yiyecek & İçecek",
    slug: "yiyecek-icecek",
    icon: "🍎",
    sub: [
      { name: "Ev Yapımı Ürünler", slug: "ev-yapimi" },
      { name: "Organik & Doğal", slug: "organik" },
      { name: "İçecek", slug: "icecek" },
    ],
  },
  {
    name: "Diğer",
    slug: "diger",
    icon: "📦",
    sub: [
      { name: "Ücretsiz Ver", slug: "ucretsiz" },
      { name: "Takas", slug: "takas" },
      { name: "Diğer", slug: "diger-genel" },
    ],
  },
];

export const getCategoryBySlug = (slug: string) =>
  CATEGORIES.find((c) => c.slug === slug || c.sub.some((s) => s.slug === slug));
