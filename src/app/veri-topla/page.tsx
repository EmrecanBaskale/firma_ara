import Link from "next/link";
import { CITIES } from "@/lib/cities";
import ScrapeForm from "@/components/ScrapeForm";

export default function VeriToplaPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-12 sm:py-16">
        <header className="flex flex-col gap-2">
          <Link
            href="/"
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            ← Firma Ara
          </Link>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Veri Topla
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Bir şehir seçin; find.com.tr firma rehberinden o şehre ait firmalar taranıp
            mevcut listeye eklenir.
          </p>
        </header>

        <ScrapeForm cities={CITIES} />
      </main>
    </div>
  );
}
