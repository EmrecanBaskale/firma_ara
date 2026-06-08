// find.com.tr firma rehberinden küçük ölçekli, hız sınırlı tarama çekirdeği.
// Hem CLI script'i (scraper/scrape.mjs) hem de /api/scrape route handler'ı
// tarafından kullanılır; tüm scraping mantığı burada tek yerde toplanır.

import * as cheerio from "cheerio";

export const BASE_URL = "https://www.find.com.tr";
const USER_AGENT = "Mozilla/5.0 (compatible; FirmaAraBot/0.1; +local-test-scrape)";
export const REQUEST_DELAY_MS = 1500;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHtml(path) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "User-Agent": USER_AGENT, "Accept-Language": "tr-TR,tr;q=0.9" },
  });
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
  return res.text();
}

function decodeEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, "&");
}

function toTitleCase(text) {
  return decodeEntities(text)
    .toLocaleLowerCase("tr")
    .replace(/(^|[\s./-])\p{L}/gu, (ch) => ch.toLocaleUpperCase("tr"));
}

async function collectListings(citySlug, pageCount, limit) {
  const items = [];
  const seenSlugs = new Set();

  for (let page = 1; page <= pageCount; page++) {
    const path = `/List/TumKategoriler/${citySlug}?Sorting=3&Page=${page}`;
    const html = await fetchHtml(path);
    const $ = cheerio.load(html);

    $(".search-item").each((_, el) => {
      const card = $(el);
      const link = card.find("h2 a").first();
      const href = link.attr("href");
      if (!href) return;

      const slug = href.replace("/Company/", "");
      if (seenSlugs.has(slug)) return;
      seenSlugs.add(slug);

      items.push({
        slug,
        name: toTitleCase(link.text().trim()),
        sector: decodeEntities(card.find("ul.categories").first().find("li a").first().text().trim()),
      });
    });

    if (items.length >= limit) break;
    if (page < pageCount) await sleep(REQUEST_DELAY_MS);
  }

  return items.slice(0, limit);
}

async function fetchCompanyDetail(slug) {
  const html = await fetchHtml(`/Company/${slug}`);
  const $ = cheerio.load(html);

  const street = decodeEntities($('[itemprop="streetAddress"]').first().text().trim());
  const district = decodeEntities($('[itemprop="addressLocality"]').first().text().trim());
  const region = decodeEntities($('[itemprop="addressRegion"]').first().text().trim());

  // streetAddress genellikle ilçe adıyla bitiyor (ör. "...NO:11/B ETİMESGUT");
  // bu durumda addressLocality'yi tekrar eklemiyoruz.
  const streetEndsWithDistrict =
    district && street.toLocaleUpperCase("tr").endsWith(district.toLocaleUpperCase("tr"));
  const addressParts = streetEndsWithDistrict ? [street] : [street, district];

  return {
    address: addressParts.filter(Boolean).map(toTitleCase).join(", "),
    city: toTitleCase(region || citySlug),
  };
}

/**
 * Belirtilen şehir için firma listesini tarar ve ilerleme olaylarını yield eder.
 *
 * Olay tipleri:
 *   { type: "info", message }
 *   { type: "progress", index, total, name, status: "ok" | "error", company?, error? }
 *   { type: "done", companies, totalFound }
 *   { type: "error", message }
 *
 * @param {string} citySlug
 * @param {{ pageCount?: number, limit?: number }} options
 */
export async function* scrapeCity(citySlug, { pageCount = 1, limit = 20 } = {}) {
  yield {
    type: "info",
    message: `Hedef: ${BASE_URL} | Şehir: ${citySlug} | Sayfa: ${pageCount} | Limit: ${limit}`,
  };

  let listings;
  try {
    listings = await collectListings(citySlug, pageCount, limit);
  } catch (err) {
    yield { type: "error", message: `Listeleme başarısız: ${err.message}` };
    return;
  }

  yield {
    type: "info",
    message: `${listings.length} firma bulundu, detay sayfaları taranıyor (her istek arası ${REQUEST_DELAY_MS}ms bekleniyor)...`,
  };

  const companies = [];
  for (const [index, item] of listings.entries()) {
    await sleep(REQUEST_DELAY_MS);
    try {
      const detail = await fetchCompanyDetail(item.slug);
      const company = {
        id: item.slug,
        name: item.name,
        address: detail.address,
        city: detail.city,
        sector: item.sector,
      };
      companies.push(company);
      yield {
        type: "progress",
        index: index + 1,
        total: listings.length,
        name: item.name,
        status: "ok",
        company,
      };
    } catch (err) {
      yield {
        type: "progress",
        index: index + 1,
        total: listings.length,
        name: item.name,
        status: "error",
        error: err.message,
      };
    }
  }

  yield { type: "done", companies, totalFound: listings.length };
}
