import { NextRequest } from "next/server";
import { scrapeCity } from "@/lib/scraper.mjs";
import { isAllowedCitySlug, getCityBySlug } from "@/lib/cities";
import { mergeCompanies } from "@/lib/companies";
import type { Company } from "@/types/company";

// Akan yanıt; statik olarak önbelleğe alınmamalı.
export const dynamic = "force-dynamic";

// scraper.mjs bir .mjs modülü olduğundan (tip bildirimi yok), TS yield edilen
// olayların şeklini tam çıkaramıyor — burada açıkça tipliyoruz.
type ScrapeEvent =
  | { type: "info"; message: string }
  | {
      type: "progress";
      index: number;
      total: number;
      name: string;
      status: "ok" | "error";
      company?: Company;
      error?: string;
    }
  | { type: "done"; companies: Company[]; totalFound: number }
  | { type: "error"; message: string };

// Sabit, muhafazakâr limitler — kullanıcı tarafından değiştirilemez.
// Arayüzün büyük ölçekli/yoğun taramaya davetiye çıkarmaması için.
const PAGE_COUNT = 1;
const LIMIT = 20;

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Geçersiz istek gövdesi.", 400);
  }

  const citySlug =
    body && typeof body === "object" && "city" in body && typeof (body as { city: unknown }).city === "string"
      ? (body as { city: string }).city
      : "";

  if (!isAllowedCitySlug(citySlug)) {
    return jsonError("Geçersiz veya desteklenmeyen şehir.", 400);
  }

  const city = getCityBySlug(citySlug)!;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };

      try {
        send({ type: "info", message: `${city.name} için tarama başlatıldı…` });

        const events = scrapeCity(citySlug, { pageCount: PAGE_COUNT, limit: LIMIT }) as AsyncGenerator<
          ScrapeEvent,
          void,
          unknown
        >;

        for await (const event of events) {
          if (event.type === "done") {
            const result = mergeCompanies(event.companies);
            send({
              type: "done",
              city: city.name,
              totalFound: event.totalFound,
              added: result.added,
              updated: result.updated,
              total: result.companies.length,
            });
          } else {
            send(event);
          }
        }
      } catch (err) {
        send({ type: "error", message: err instanceof Error ? err.message : "Bilinmeyen hata oluştu." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
