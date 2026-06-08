# Scraper

`scrape.mjs`, [find.com.tr](https://www.find.com.tr) firma rehberinden **isim, adres, sektör** bilgilerini toplayıp `data/companies.json` dosyasına yazan, hız sınırlı (rate-limited) bağımsız bir Node.js script'idir.

## Çalıştırma

```bash
node scraper/scrape.mjs [sehir-slug] [sayfa-sayisi] [firma-limiti]

# örnek: Ankara'dan 2 sayfa, en fazla 30 firma
node scraper/scrape.mjs ankara 2 30
```

`sehir-slug`, find.com.tr'nin URL yapısındaki şehir adıdır (ör. `ankara`, `istanbul`, `izmir`).

## Kapsam ve sınırlamalar (önemli)

- **robots.txt**: find.com.tr `robots.txt` dosyası yalnızca kullanıcı hesabı/iş ilanı sayfalarını (`/User/...`) kapatıyor; genel firma dizini ve profil sayfaları taramaya açık.
- **Toplanan alanlar**: Site, telefon numaralarını ve vergi/sicil bilgilerini herkese açık göstermiyor (HTML'de `blurText` class'ı ile sahte placeholder değerlerle maskelenmiş; gerçek iletişim için giriş/"Mesaj Gönder" gerekiyor). Firmanın kendi web sitesi/sosyal medya hesapları da profillerde yer almıyor. Bu nedenle scraper yalnızca **isim, adres, şehir, sektör** alanlarını toplar — `phone`, `website`, `social` alanları boş kalır.
- **Hız sınırlama**: İstekler arası 1.5 saniye bekleme uygulanır; yalnızca küçük ölçekli, test amaçlı taramalar için tasarlanmıştır.
- **Kaynak ve atıf**: find.com.tr'nin kendi açıklamasına göre veriler "kamuya açık Ticaret Sicil Gazetesi kayıtlarından otomatik olarak derleniyor". Üretim ortamında kullanmadan önce sitenin güncel kullanım şartlarını tekrar gözden geçirin.

## Çıktı

`data/companies.json` — uygulamanın `src/lib/companies.ts` üzerinden okuduğu, `Company[]` tipinde JSON dizisi. Bu dosya varsa uygulama örnek veri (`companies.sample.json`) yerine bunu kullanır.
