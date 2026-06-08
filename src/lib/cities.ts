// Veri toplama özelliği için sabit şehir listesi (allow-list).
// /api/scrape bu listeye karşı doğrulama yapar; rastgele/keyfi slug kabul edilmez.
// Slug'lar find.com.tr'nin URL yapısındaki şehir adlarıyla eşleşir
// (Türkçe karakterlerin küçük harfe çevrilmiş hâli, ör. "Şanlıurfa" -> "sanliurfa").

export interface City {
  slug: string;
  name: string;
}

export const CITIES: City[] = [
  { slug: "istanbul", name: "İstanbul" },
  { slug: "ankara", name: "Ankara" },
  { slug: "izmir", name: "İzmir" },
  { slug: "bursa", name: "Bursa" },
  { slug: "antalya", name: "Antalya" },
  { slug: "adana", name: "Adana" },
  { slug: "konya", name: "Konya" },
  { slug: "gaziantep", name: "Gaziantep" },
  { slug: "sanliurfa", name: "Şanlıurfa" },
  { slug: "kayseri", name: "Kayseri" },
  { slug: "mersin", name: "Mersin" },
  { slug: "eskisehir", name: "Eskişehir" },
  { slug: "diyarbakir", name: "Diyarbakır" },
  { slug: "samsun", name: "Samsun" },
  { slug: "denizli", name: "Denizli" },
  { slug: "kocaeli", name: "Kocaeli" },
  { slug: "sakarya", name: "Sakarya" },
  { slug: "trabzon", name: "Trabzon" },
  { slug: "malatya", name: "Malatya" },
  { slug: "erzurum", name: "Erzurum" },
];

const SLUG_SET = new Set(CITIES.map((c) => c.slug));

export function isAllowedCitySlug(slug: string): boolean {
  return SLUG_SET.has(slug);
}

export function getCityBySlug(slug: string): City | undefined {
  return CITIES.find((c) => c.slug === slug);
}
