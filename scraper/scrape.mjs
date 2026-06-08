// Find.com.tr firma rehberinden küçük ölçekli, hız sınırlı bir test taraması.
// Kullanım: node scraper/scrape.mjs [sehir-slug] [sayfa-sayisi] [firma-limiti]
// Örnek:    node scraper/scrape.mjs ankara 1 20
//
// Tarama mantığı src/lib/scraper.mjs'te paylaşılan bir modülde yaşıyor (hem bu
// CLI script hem de web arayüzündeki /api/scrape route'u onu kullanıyor); bu
// dosya yalnızca CLI girdisini okuyup ilerlemeyi konsola yazan ve sonucu
// data/companies.json'a yazan ince bir sarmalayıcı.

import { writeFile } from "fs/promises";
import { join } from "path";
import { scrapeCity } from "../src/lib/scraper.mjs";

const [, , citySlug = "ankara", pageCountArg = "1", limitArg = "20"] = process.argv;
const pageCount = Number(pageCountArg);
const limit = Number(limitArg);

async function main() {
  console.log(`Not: bu site telefon/website/sosyal medya bilgilerini herkese açık göstermiyor;`);
  console.log(`bu yüzden yalnızca isim, adres ve sektör alanları toplanıyor.\n`);

  const companies = [];

  for await (const event of scrapeCity(citySlug, { pageCount, limit })) {
    switch (event.type) {
      case "info":
        console.log(event.message);
        break;
      case "progress":
        if (event.status === "ok") {
          console.log(`  [${event.index}/${event.total}] ✓ ${event.name}`);
        } else {
          console.warn(`  [${event.index}/${event.total}] ✗ ${event.name} -> ${event.error}`);
        }
        break;
      case "done":
        companies.push(...event.companies);
        break;
      case "error":
        throw new Error(event.message);
    }
  }

  const outPath = join(process.cwd(), "data", "companies.json");
  await writeFile(outPath, JSON.stringify(companies, null, 2), "utf-8");
  console.log(`\n${companies.length} kayıt yazıldı: ${outPath}`);
}

main().catch((err) => {
  console.error("Tarama başarısız oldu:", err);
  process.exitCode = 1;
});
