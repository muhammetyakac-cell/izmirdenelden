# İZMİRDENELDEN - KAPSAMLI SEO STRATEJİSİ VE UYGULAMA PLANI

Bu doküman, İzmir merkezli, elden teslim odaklı ikinci el ve sıfır alışveriş/ilan platformu **izmirdenelden** projesinin arama motorlarında (başta Google olmak üzere) en üst sıralara çıkması, organik trafik elde etmesi ve yerel SEO'da lider konuma gelmesi için hazırlanan aşırı kapsamlı ve detaylı SEO (Arama Motoru Optimizasyonu) planıdır.

Doküman; teknik SEO, sayfa içi (on-page) SEO, site hızı/Core Web Vitals optimizasyonları, yerel (local) SEO, içerik stratejisi, backlink/site dışı (off-page) SEO, izleme/raporlama altyapısı ve fazlara bölünmüş bir yol haritası olmak üzere 9 ana bölümden oluşmaktadır.

---

## 1. GİRİŞ VE PROJE TANIMI

### 1.1. Projenin Hedefleri
*   **Yerel Liderlik:** İzmir genelinde "ikinci el eşya", "elden teslim ilanlar", "İzmir sahibinden" aramalarında akla gelen ilk platform olmak.
*   **Güven Odaklı Organik Trafik:** Kullanıcıların kargo ve dolandırıcılık endişesi yaşamadan, doğrudan elden teslim alabileceği ürünleri Google aramalarında kolayca bulmasını sağlamak.
*   **Yüksek Dönüşüm Oranı (CRO):** Arama motorlarından gelen trafiği en hızlı şekilde üye kaydına, ilan yayınına ve platform içi mesajlaşmaya (sohbete) yönlendirmek.

### 1.2. Hedef Kitle ve Arama Niyeti (Search Intent)
izmirdenelden kullanıcıları iki ana arama niyetiyle siteye gelir:
1.  **Satın Alma Niyetli Aramalar (Transactional Intent):** İzmir içinde belirli bir ilçede (örn: *Bornova ikinci el koltuk*, *Karşıyaka satılık bisiklet*) hızlıca ürün bulup elden teslim almak isteyen alıcılar.
2.  **Hizmet ve Satış Niyetli Aramalar (Commercial/Informational Intent):** Evindeki eşyaları İzmir içinde hızlıca elden çıkarmak isteyen, komisyon ödemek istemeyen satıcılar.

---

## 2. TEKNİK SEO STRATEJİSİ (TECHNICAL SEO)

Teknik SEO, arama motoru botlarının (Googlebot vb.) siteyi sorunsuz bir şekilde taramasını (crawling), anlamlandırmasını ve dizine eklemesini (indexing) sağlar. Next.js 16 (App Router) mimarisi üzerine kurulu projemizde teknik SEO aşağıdaki kurallara göre yapılandırılacaktır.

### 2.1. Sunucu Tarafı ve İstemci Tarafı Yönetimi (Rendering)
Next.js'in Server ve Client Components ayrımını doğru kullanmak, botların içeriği ilk yüklemede (HTML içinde) görmesi için kritiktir.
*   **Statik ve ISR (Incremental Static Regeneration) Kullanımı:**
    *   **Ana Sayfa (`/`):** Dinamik ilanlar barındırsa da ilk yükleme hızının maksimum olması için ISR (`revalidate: 60` - 1 dakika veya `revalidate: 300` - 5 dakika) ile sunulmalıdır.
    *   **Kategori Sayfaları (`/kategori/[slug]`):** ISR kullanılarak oluşturulacaktır. Yeni ilan eklendiğinde arka planda sayfa güncellenecek, botlar geldiğinde her zaman tam oluşturulmuş (pre-rendered) HTML bulacaktır.
    *   **İlan Detay Sayfaları (`/ilan/[id]`):** Dinamik yapısından dolayı Server-Side Rendering (SSR) veya kısa süreli ISR (örn: `revalidate: 60`) ile sunulmalıdır. İlan detayındaki fiyat, başlık ve açıklamalar botlara doğrudan HTML olarak iletilmelidir.
*   **İstemci Tarafı (Client Component) Sınırları:**
    *   Mesajlaşma ekranı (`/mesajlar`), profil düzenleme (`/profil`) ve yeni ilan ekleme (`/ilan/yeni`) sayfaları botlar için kapalı olmalıdır (noindex). Bu sayfalar tamamen Client Component (`'use client'`) olarak çalışabilir.

### 2.2. Dinamik Metadata ve Başlık Yönetimi
Next.js 16 Metadata API kullanılarak her sayfa için benzersiz `title`, `description`, `canonical` ve `robots` etiketleri oluşturulacaktır.

#### 2.2.1. İlan Detay Sayfası Metadata Yapısı
Her ilan sayfası için dinamik başlık ve açıklama oluşturulmalıdır.
*   **Başlık Şablonu:** `[İlan Başlığı] - İzmir [İlçe] | izmirdenelden`
    *   *Örnek:* `Temiz iPhone 13 128 GB - İzmir Bornova | izmirdenelden`
*   **Açıklama Şablonu:** `İzmir [İlçe] konumunda elden teslim [İlan Başlığı]. Fiyat: [Fiyat] TL. Detaylar ve satıcıyla ücretsiz mesajlaşmak için hemen tıklayın.`
    *   *Örnek:* `İzmir Bornova konumunda elden teslim Temiz iPhone 13 128 GB. Fiyat: 24.500 TL. Detaylar ve satıcıyla ücretsiz mesajlaşmak için hemen tıklayın.`

```typescript
// src/app/ilan/[id]/page.tsx içerisindeki dinamik metadata fonksiyonu örneği
export async function generateMetadata({ params }: { params: { id: string } }) {
  const ilan = await getListingDetail(params.id);
  if (!ilan) return { title: "İlan Bulunamadı | izmirdenelden" };

  const konumText = ilan.district ? `İzmir ${ilan.district}` : "İzmir";
  const fiyatText = ilan.price === 0 ? "Ücretsiz" : `${ilan.price.toLocaleString("tr-TR")} ₺`;

  return {
    title: `${ilan.title} - ${konumText} | izmirdenelden`,
    description: `${konumText} konumunda elden teslim ${ilan.title}. Fiyat: ${fiyatText}. Detaylar ve satıcıyla ücretsiz sohbet etmek için tıklayın.`,
    alternates: {
      canonical: `https://izmirdenelden.vercel.app/ilan/${ilan.id}`,
    },
    openGraph: {
      title: `${ilan.title} - ${konumText}`,
      description: `${fiyatText} - Elden Teslim İkinci El İlanı`,
      images: ilan.images && ilan.images.length > 0 ? [ilan.images[0]] : ["/default-og-image.png"],
    }
  };
}
```

### 2.3. Canonical URL ve Filtre Parametreleri
Kategori ve arama sayfalarında sıralama (`?sort=...`), görünüm (`?view=...`), minimum-maksimum fiyat (`?price_min=...`) gibi sorgu parametreleri kopya içerik (duplicate content) riski yaratır.
*   Tüm filtreleme sayfalarının canonical etiketi, parametresiz ana kategori URL'ini göstermelidir.
    *   *URL:* `/kategori/elektronik?sort=fiyat-artan&price_min=1000`
    *   *Canonical:* `https://izmirdenelden.vercel.app/kategori/elektronik`

### 2.4. Sitemaps (Site Haritaları) ve Robots.txt
Next.js'in dinamik sitemap özelliğini kullanarak otomatik güncellenen XML sitemap'ler oluşturulacaktır.

*   **Dinamik Sitemap Bölünmesi (`sitemap.ts`):**
    *   `sitemap-static.xml`: Ana sayfa, hakkımızda, iletişim, kullanım koşulları vb.
    *   `sitemap-categories.xml`: Tüm aktif kategoriler ve alt kategoriler.
    *   `sitemap-listings.xml`: Yayında olan tüm aktif ilanlar (Supabase'den çekilen aktif ilan ID'leri ve slug'ları). Süresi dolmuş, silinmiş veya pasife alınmış ilanlar anında sitemap'ten çıkarılmalıdır.
*   **Robots.txt Kuralları:**
    *   Arama motoru botlarının üye giriş, kayıt, şifre sıfırlama, profil ve mesajlaşma gibi tarama bütçesini (crawl budget) boşa harcayacak sayfaları taramasını engellemeliyiz.

```typescript
// src/app/robots.ts örneği
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/profil/',
        '/mesajlar/',
        '/ilan/yeni/',
        '/auth/',
        '/api/',
        '*?sort=*',
        '*?price_*',
      ],
    },
    sitemap: 'https://izmirdenelden.vercel.app/sitemap.xml',
  };
}
```

### 2.5. Kalıcı URL Yapısı (Slugify)
İlanların ve kategorilerin URL'leri temiz, okunabilir ve Türkçe karakter içermeyen SEO dostu slug'lardan oluşmalıdır.
*   **Kategori URL:** `/kategori/ev-esyalari-mobilya` (Doğru) - `/kategori/Ev%20E%C5%9Fyalar%C4%B1` (Yanlış)
*   **İlan URL:** `/ilan/karsiyaka-temiz-ofis-koltugu-[id]` veya `/ilan/[id]` (Mevcut sistemde `/ilan/[id]` kullanılmaktadır. URL'lerin sonuna veya başına başlık slug'ı eklenmesi tıklama oranını artırır).

---

## 3. SİTE HIZI VE CORE WEB VITALS OPTİMİZASYONU

Google, sayfa deneyimini (Page Experience) sıralama faktörü olarak kullanmaktadır. Vercel üzerinde barındırdığımız Next.js 16 projemizin Core Web Vitals metriklerinde "Good" (Yeşil) seviyesinde olması şarttır.

```
+-------------------------------------------------------------------+
|                     CORE WEB VITALS HEDEFLERİ                     |
+----------------------+----------------------+---------------------+
| Metric               | Açıklama             | Hedef               |
+----------------------+----------------------+---------------------+
| LCP (Largest Paint)  | En Büyük Boyama      | < 2.5 saniye        |
| INP (Interaction)    | Etkileşim Gecikmesi  | < 200 milisaniye    |
| CLS (Layout Shift)   | Düzen Kayması        | < 0.1               |
+----------------------+----------------------+---------------------+
```

### 3.1. Görsel Optimizasyonu (LCP ve CLS Çözümü)
İlan platformlarında görseller sayfa ağırlığının %80'ini oluşturur.
*   **Next/Image Kullanımı:** Tüm ilan kartlarında ve detay sayfalarında standart `<img>` yerine Next.js'in `Image` component'i kullanılmalıdır. Bu sayede:
    *   Görseller otomatik olarak WebP veya AVIF formatına dönüştürülür.
    *   Ekran boyutuna göre uygun çözünürlükte (srcset) servis edilir.
    *   Lazy loading (tembel yükleme) varsayılan olarak açık gelir.
*   **Sabit Boyutlar ve CLS:** Görsellerin yüklenirken sayfa düzenini kaydırmasını önlemek için `width` ve `height` değerleri mutlaka tanımlanmalı veya `fill` modu kullanılıyorsa ebeveyn div'e sabit oranlar (aspect-ratio) verilmelidir.
*   **Supabase Storage Sıkıştırma:** Kullanıcı resim yüklediğinde, istemci tarafında veya Supabase Edge Function üzerinde resim boyutu maksimum 1200px genişliğe düşürülmeli ve kalitesi sıkıştırılmalıdır (örn: JPEG %80 kalite).

### 3.2. JavaScript ve CSS Optimizasyonu
*   **Gereksiz Paketlerin Temizlenmesi:** Projede ağır kütüphanelerden kaçınılmalı, vanilla CSS ve yerleşik tarayıcı API'leri tercih edilmelidir.
*   **Font Optimizasyonu:** `next/font/google` kullanılarak yazı tipleri (örn: Inter, Outfit) yerel olarak sunulmalı, harici Google Font istekleri engellenmelidir. Yazı tipi yüklenirken `display: swap` kullanılarak metinlerin anında görünmesi sağlanmalıdır.
*   **Dinamik Import (Dynamic Imports):** Ağır istemci bileşenleri (örneğin ilan konum haritası, resim galerisi modalları) sadece kullanıcı etkileşime girdiğinde yüklenmelidir (`next/dynamic` ile lazy load edilerek).

### 3.3. Veritabanı ve API Performansı
*   **Supabase Indeksleri:** Arama ve kategori sayfalarının hızlı yanıt vermesi için Postgres veritabanında sık filtrelenen alanlara indeks (index) atılmalıdır:
    *   `listings(category_id, status)`
    *   `listings(district, status)`
    *   `listings(created_at DESC)`
*   **Sayfalama (Pagination):** Sonsuz kaydırma (infinite scroll) yerine arama motoru botlarının tüm ilanları bulabilmesi için link içeren numaralı sayfalama (pagination) veya "Daha Fazla Göster" butonunun yanında sitemap'te tüm linklerin sunulması tercih edilmelidir.

---

## 4. SAYFA İÇİ (ON-PAGE) SEO VE İÇERİK STRATEJİSİ

Sayfa içi SEO, sayfa içeriklerinin arama motorları tarafından doğru anlaşılması ve kullanıcı deneyiminin optimize edilmesidir.

### 4.1. Semantik HTML ve Başlık (Heading) Hiyerarşisi
Her sayfada yapısal olarak semantik etiketler (`<header>`, `<main>`, `<footer>`, `<section>`, `<article>`, `<aside>`) kullanılmalıdır.

*   **Ana Sayfa Hiyerarşisi:**
    *   `<h1>`: İzmir'in Elden Teslim İkinci El İlan Platformu - izmirdenelden
    *   `<h2>`: Popüler Kategoriler
    *   `<h2>`: En Yeni İlanlar
    *   `<h3>`: [İlan Kartı Başlıkları] (İlan kartı başlıklarında `<h3>` kullanılarak hiyerarşi korunur).
*   **İlan Detay Sayfası Hiyerarşisi:**
    *   `<h1>`: [İlan Başlığı] (örn: Arçelik No-Frost Buzdolabı)
    *   `<h2>`: İlan Açıklaması
    *   `<h2>`: Satıcı Bilgileri ve Konum
    *   `<h2>`: Benzer İlanlar
*   **Kategori Sayfası Hiyerarşisi:**
    *   `<h1>`: İzmir [Kategori Adı] İlanları (örn: İzmir Elektronik İlanları)
    *   `<h2>`: Alt Kategoriler veya İlçeler

### 4.2. JSON-LD Yapılandırılmış Veri (Schema Markup)
Arama motorlarına sayfa içeriği hakkında net veri sağlamak için JSON-LD biçiminde şema etiketleri dinamik olarak sayfalara enjekte edilmelidir.

#### 4.2.1. İlan Sayfası İçin Product Şeması
Google arama sonuçlarında ürünün fiyatı, stoğu (yayında olup olmadığı) ve açıklaması doğrudan "Rich Snippet" olarak görünür.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "Temiz Ofis Koltuğu",
  "image": [
    "https://dlpghzsxhnesjbfgoseq.supabase.co/storage/v1/object/public/listing-images/koltuk.jpg"
  ],
  "description": "Bornova'da elden teslim çok temiz durumda, az kullanılmış siyah çalışma sandalyesi.",
  "offers": {
    "@type": "Offer",
    "url": "https://izmirdenelden.vercel.app/ilan/123",
    "priceCurrency": "TRY",
    "price": "1250",
    "itemCondition": "https://schema.org/UsedCondition",
    "availability": "https://schema.org/InStock",
    "areaServed": {
      "@type": "AdministrativeArea",
      "name": "İzmir"
    }
  }
}
</script>
```

#### 4.2.2. Kategori Sayfası İçin Breadcrumb (Yol Haritası) Şeması
Kullanıcının ve botların sitenin derinliğini anlamasına yardımcı olur:
`Ana Sayfa > Elektronik > Telefon > Akıllı Telefon`

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [{
    "@type": "ListItem",
    "position": 1,
    "name": "Ana Sayfa",
    "item": "https://izmirdenelden.vercel.app"
  },{
    "@type": "ListItem",
    "position": 2,
    "name": "Elektronik",
    "item": "https://izmirdenelden.vercel.app/kategori/elektronik"
  },{
    "@type": "ListItem",
    "position": 3,
    "name": "Telefon",
    "item": "https://izmirdenelden.vercel.app/kategori/telefon"
  }]
}
</script>
```

### 4.3. Kullanıcı Tarafından Oluşturulan İçerik (UGC) SEO Kalitesi
İlan açıklamalarının zengin olması sitenin daha fazla uzun kuyruklu (long-tail) kelimede indekslenmesini sağlar.
*   **Minimum Açıklama Sınırı:** İlan eklerken açıklama kısmına en az 100 karakter yazma zorunluluğu getirilmelidir.
*   **Otomatik Yönlendirme ve Tavsiyeler:** Açıklama kutusunun altında "Ürünün markasını, modelini, ne kadar süre kullandığınızı ve elden teslim almak için buluşabileceğiniz yerleri (metro istasyonu vb.) yazarak daha hızlı satabilirsiniz" gibi yönlendirici placeholder'lar kullanılmalıdır.
*   **Görsel Alt Etiketleri (Alt Tags):** İlan detay sayfasındaki resimlerin `alt` etiketleri boş bırakılmamalıdır. Otomatik olarak `alt="[İlan Başlığı] - İzmir [İlçe] elden teslim"` formatında oluşturulmalıdır.

### 4.4. Site İçi Linkleme (Internal Linking) Stratejisi
Botların sitenin derinliklerine sızabilmesi için güçlü bir site içi link ağı kurulmalıdır.
*   **Benzer İlanlar Modülü:** İlan detay sayfasının altında, aynı kategorideki ve yakın ilçelerdeki diğer 4 aktif ilanın linki listelenmelidir.
*   **İlçe Bazlı Linkler:** Kategori sayfalarının en altında "Öne Çıkan İlçeler" başlığıyla İzmir'in popüler ilçelerinin (Bornova, Karşıyaka, Buca vb.) ilgili kategori sayfalarına linkler verilmelidir. (Örn: *Bornova Ev Eşyaları İlanları*, *Karşıyaka Bisiklet İlanları*).
*   **Kırıntı Menü (Breadcrumbs):** Sayfaların sol üst köşesinde görsel ve tıklanabilir breadcrumb menüsü bulunmalıdır.

---

## 5. YEREL SEO (LOCAL SEO) STRATEJİSİ

**izmirdenelden** adı gereği tamamen İzmir odaklı bir projedir. Bu nedenle klasik e-ticaret sitelerinden farklı olarak yerel SEO kriterlerine maksimum uyum göstermelidir.

### 5.1. İzmir İlçeleri ve Mahalleleri İçin İlan Sayfaları
İzmir'de insanlar çoğunlukla kendi ilçelerindeki veya metro/tramvay güzergahlarındaki ilanları ararlar.
*   **İlçe İlan Sayfaları Yapılandırması:** Sitede `/ilanlar/[ilce-slug]` yapısı kurulmalıdır:
    *   `/ilanlar/karsiyaka`
    *   `/ilanlar/bornova`
    *   `/ilanlar/buca`
*   **Dinamik İçerik Blokları:** Bu sayfaların başlığı `İzmir Karşıyaka İkinci El Eşya ve Elden Teslim İlanlar` olmalı, altında ise o ilçede yayında olan ilanlar listelenmelidir. Eğer ilan yoksa "Şu an Karşıyaka ilçesinde ilan bulunmuyor, ancak yakındaki Bornova veya Bayraklı ilanlarına göz atabilirsiniz" gibi yönlendirmelerle botların sitede kalması sağlanmalıdır.

### 5.2. İzmir Ulaşım ve Teslimat Noktaları Odaklı Aramalar
İzmir'de elden teslimatın en yoğun yapıldığı yerler metro, izban istasyonları ve vapur iskeleleridir.
*   İlan ekleme formuna "Buluşma Noktası" seçeneği eklenerek İzmir'deki ana noktalar (örn: *Bornova Metro*, *Karşıyaka İskele*, *Hilal Aktarma Merkezi*, *Buca Şirinyer İzban*) seçtirilebilir.
*   Bu teslimat noktaları için özel arama sayfaları veya etiket sayfaları oluşturularak arama motorlarının dizine eklemesi sağlanabilir. (Örn: `/teslimat-noktasi/bornova-metro`). "Bornova metro elden teslim ikinci el" aramasında site doğrudan ilk sırada çıkacaktır.

### 5.3. Google Business Profile ve Harita Kaydı
izmirdenelden markası adına bir "Google Benim İşletmem" (Google Business Profile) hesabı açılmalıdır.
*   **Başlık:** `izmirdenelden - İzmir İkinci El ve Elden Teslim İlan Platformu`
*   **Kategori:** İlan Panosu (Classified Ads Agency) veya İnternet Portalı.
*   **Adres ve Lokasyon:** İzmir içinde fiziksel bir ofis adresi girilerek haritada doğrulanmalıdır.
*   **Web Sitesi Bağlantısı:** Haritadaki web sitesi linki doğrudan ana sayfaya yönlendirilmeli ve sonuna UTM parametresi eklenmelidir (`https://izmirdenelden.vercel.app/?utm_source=google&utm_medium=organic&utm_campaign=gbp`).

---

## 6. SİTE DIŞI SEO VE BACKLINK STRATEJİSİ (OFF-PAGE SEO)

Arama motorları nezdinde sitenin otoritesini (Domain Authority) artırmak için kaliteli ve doğal geri bağlantılar (backlink) kazanılmalıdır.

```
       +-------------------------------------------------------+
       |                  BACKLINK KANALLARI                   |
       +---------------------------+---------------------------+
       | Kanal                     | Yöntem                    |
       +---------------------------+---------------------------+
       | İzmir Yerel Haber Siteleri| Tanıtım yazıları,         |
       |                           | röportajlar               |
       +---------------------------+---------------------------+
       | İzmir Forum & Topluluklar | Ekşi Sözlük, yerel forum, |
       |                           | Reddit paylaşımları       |
       +---------------------------+---------------------------+
       | Üniversite Grupları       | Ege, DEÜ öğrenci          |
       |                           | toplulukları, kulüpler    |
       +---------------------------+---------------------------+
```

### 6.1. İzmir Yerel Medya ve Haber Siteleri
İzmir'in köklü yerel basın sitelerinden (Yeni Asır, Ege Postası, İzmir Kent Haber vb.) alınacak backlinkler yerel SEO gücünü katlayacaktır.
*   "İzmir'de elden teslim güvenli alışveriş dönemini başlatan girişim: izmirdenelden" temalı basın bültenleri hazırlanarak bu sitelerde yayınlanması sağlanmalıdır.

### 6.2. Üniversite Toplulukları ve Öğrenci Odaklı Backlinkler
İzmir'deki üniversite öğrencileri (Ege Üniversitesi, Dokuz Eylül Üniversitesi, İzmir Yüksek Teknoloji Enstitüsü, Yaşar Üniversitesi vb.) ikinci el eşya alım satımında en aktif kitledir.
*   Üniversite öğrenci kulüplerinin web sitelerinden, öğrenci forumlarından ve sosyal medya gruplarından siteye link çıkışları sağlanmalıdır. `.edu` uzantılı sitelerden gelecek bağlantılar Google gözünde site güvenilirliğini (TrustRank) ciddi oranda artırır.

### 6.3. Doğal Bağlantı Yemi (Link Baiting) İçerikleri
Aylık veya yıllık olarak "İzmir İkinci El Piyasa Raporu" veya "İzmir'de Öğrenciler İçin En Uygun Eşya Dizme Rehberi" gibi infografik ve veri odaklı blog yazıları hazırlanarak diğer blogların ve forumların bu içeriklere kaynak olarak link vermesi (cite) teşvik edilmelidir.

---

## 7. GÜVENLİK, SPAM KONTROLÜ VE SOFT 404 YÖNETİMİ

Spam ilanlar ve kırık linkler arama motoru botlarının site kalitesini düşük olarak puanlamasına yol açar.

### 7.1. İlan Yayından Kaldırma ve Süre Sonu Yönetimi (Kırık Link Önleme)
Satılan veya süresi dolan ilan sayfaları hemen silinip 404 (Bulunamadı) hatasına düşürülmemelidir. Binlerce ilanın sürekli silinip 404 vermesi tarama bütçesini tüketir ve dizin kalitesini düşürür.
*   **Strateji:** İlan pasif olduğunda veya silindiğinde:
    1.  Sayfa yayında kalmaya devam eder, ancak ilan detayında büyük kırmızı bir uyarı kutusuyla "Bu ilan satılmış veya yayından kaldırılmıştır" yazılır.
    2.  İlanın fiyatı ve satıcı bilgileri gizlenir, "Mesaj Gönder" butonu pasifleştirilir.
    3.  Arama motoru botlarına sayfanın artık aktif olmadığını bildirmek için sayfaya `<meta name="robots" content="noindex, follow">` etiketi eklenir. Böylece sayfa zamanla Google dizininden silinir ama ani 404 hataları oluşmaz.
    4.  Kullanıcıyı sitede tutmak için sayfanın altına "Karşıyaka bölgesindeki diğer Elektronik ilanlarına göz atın" şeklinde alternatif linkler sunulur.

### 7.2. Spam ve Fake İlan Algılama
*   **Telefon Doğrulama:** İlan eklemek için SMS doğrulaması zorunlu hale getirilerek spam botların binlerce sahte ilan açması ve sitenin çöplüğe dönmesi engellenmelidir.
*   **İçerik Filtreleme:** İlan başlıklarında veya açıklamalarında geçen bahis, cinsel içerik veya illegal kelimeler otomatik olarak taranmalı ve bu ilanlar doğrudan taslak moduna alınarak botların indekslemesi önlenmelidir.

---

## 8. İZLEME, ANALİZ VE SEO RAPORLAMA ALTYAPISI

SEO çalışmalarının başarısını ölçmek ve teknik hataları anında yakalamak için entegrasyonlar kurulmalıdır.

### 8.1. Google Search Console Kurulumu
*   Web sitesi Google Search Console'a eklenmeli ve DNS üzerinden mülkiyet doğrulaması yapılmalıdır.
*   Sitemap dosyaları (`/sitemap.xml`) Search Console panelinden Google'a bildirilmeli.
*   Dizine ekleme (indexation) hataları, mobil uyumluluk uyarıları ve tarama istatistikleri haftalık olarak takip edilmelidir.

### 8.2. Web Analitik Araçları (Analytics)
*   **Google Analytics 4 (GA4):** Kullanıcıların hangi organik kelimelerle siteye geldiği, sitede kalma süreleri (dwell time) ve hemen çıkma oranları (bounce rate) analiz edilmelidir.
*   **Etkinlik Takibi (Event Tracking):** Arama motorundan gelen kullanıcıların kaçının "Mesaj Gönder" butonuna tıkladığı veya "İlanı Yayınla" aşamasına ulaştığı dönüşüm olarak izlenmelidir.

---

## 9. AŞAMALARA GÖRE SEO YOL HARİTASI (ROADMAP)

SEO planı, projenin büyümesine paralel olarak 5 ana faza bölünmüştür.

```mermaid
graph TD
    F1[Faz 1: Teknik SEO & Temel Kurulum] --> F2[Faz 2: Core Web Vitals & Hız]
    F2 --> F3[Faz 3: İlçe Sayfaları & UGC]
    F3 --> F4[Faz 4: Yerel SEO & Backlink]
    F4 --> F5[Faz 5: Raporlama & Optimizasyon]
```

### FAZ 1: Teknik Altyapı ve Temel Kurulum (1. - 2. Hafta)
*   Next.js 16 Metadata API entegrasyonunun tamamlanması.
*   Tüm sayfalar için `canonical` etiketlerinin dinamik üretilmesi.
*   Dinamik `sitemap.xml` ve `robots.txt` dosyalarının yayına alınması.
*   Google Search Console ve GA4 kurulumlarının yapılması.
*   URL yapısının SEO dostu olarak standartlaştırılması.

### FAZ 2: Core Web Vitals ve Performans Optimizasyonu (3. - 4. Hafta)
*   Tüm `<img>` etiketlerinin `<Image>` component'ine dönüştürülmesi.
*   Görsellerin sıkıştırılarak WebP formatında sunulması.
*   Yazı tiplerinin `next/font` ile yerelleştirilmesi ve CLS hatalarının giderilmesi.
*   Supabase veritabanında ilan sorguları için gerekli indekslerin oluşturulması.

### FAZ 3: İçerik Yapılandırması ve İlçe Sayfaları (5. - 6. Hafta)
*   İlan detay sayfalarına `Product` (JSON-LD) şemasının eklenmesi.
*   Kategori ve ilan detay sayfalarına `Breadcrumb` şemasının entegre edilmesi.
*   İzmir ilçelerine özel `/ilanlar/[ilce-slug]` yapısının kodlanması.
*   İlan açıklama formuna minimum karakter sınırı ve bilgilendirici yönergelerin eklenmesi.

### FAZ 4: Yerel SEO ve Tanıtım Çalışmaları (7. - 8. Hafta)
*   Google Business Profile (Benim İşletmem) kaydının yapılması ve doğrulanması.
*   İzmir yerel haber sitelerinden tanıtım yazıları ve röportajlar ile link inşası.
*   Üniversite toplulukları ve öğrenci forumlarında platformun tanıtılması.
*   Kullanıcı ilanlarındaki resimlerin otomatik alt etiketlerinin (`alt="..."`) devreye alınması.

### FAZ 5: Analiz, İzleme ve Sürekli İyileştirme (9. Hafta ve Sonrası)
*   Search Console üzerinden dizin durumunun ve organik tıklamaların izlenmesi.
*   Hemen çıkma oranı yüksek olan sayfaların analizi ve UX geliştirmeleri.
*   Pasif ilanların Soft 404 vermesini engelleyecek "noindex" ve alternatif yönlendirme sisteminin kontrolü.
*   Anahtar kelime sıralamalarının (örn: "İzmir ikinci el eşya") takibi ve rakiplerin analizi.
