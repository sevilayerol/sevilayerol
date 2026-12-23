# Sevilay Erol — Bilişim İl Koordinatörü | YEĞİTEK Blogu

Millî Eğitim Bakanlığı bünyesinde yürütülen **YEĞİTEK** projeleri (FATİH, EBA, MEBİ, eTwinning, Pardus ETAP, Scientix, FCL, BTR ve Eğitimde Yapay Zekâ) hakkında güncel bilgilendirmeler ve uygulama rehberleri sunan modern, duyarlı (responsive) kişisel blog ve içerik yönetim platformu.

## Teknoloji Yığını

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Stil:** Tailwind CSS + `@tailwindcss/typography` (Açık / Koyu Tema destekli)
- **Veritabanı & Kimlik Doğrulama:** Supabase (PostgreSQL + RLS + `@supabase/ssr`)
- **Yayınlama:** Vercel

## Özellikler

- **Ana Sayfa:** Koordinatör tanıtımı, canlı duyuru akışı, öne çıkan rehberler, YEĞİTEK projeleri hızlı erişim kartları ve son yazılar.
- **Yazılar & Rehberler (`/yazilar`):** Kategori filtreleme, tam metin arama ve Markdown destekli makale okuma sayfaları (`/yazilar/[slug]`).
- **YEĞİTEK Projeleri (`/projeler`):** Temel projeler, hedef kitleler ve resmî portal bağlantıları.
- **Hakkımda (`/hakkimda`) & İletişim (`/iletisim`):** Veritabanından yönetilen biyografi ve Supabase'e kaydedilen iletişim formu.
- **Yönetim Paneli (`/admin`):** Supabase Auth + `public.admin_users` yetkilendirmesi ile yazı, duyuru, proje, gelen mesaj ve profil ayarları yönetimi.

## Kurulum

1. `.env.example` dosyasını `.env.local` olarak kopyalayıp Supabase bilgilerinizi girin:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://odtnudsrkjwoordzeybq.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```
2. Bağımlılıkları yükleyin ve çalıştırın:
   ```bash
   npm install
   npm run dev
   ```
