"use client";

import { useState } from "react";
import type { City } from "@/lib/cities";

interface ScrapeFormProps {
  cities: City[];
}

type ScrapeEvent =
  | { type: "info"; message: string }
  | {
      type: "progress";
      index: number;
      total: number;
      name: string;
      status: "ok" | "error";
      error?: string;
    }
  | {
      type: "done";
      city: string;
      totalFound: number;
      added: number;
      updated: number;
      total: number;
    }
  | { type: "error"; message: string };

type DoneEvent = Extract<ScrapeEvent, { type: "done" }>;

export default function ScrapeForm({ cities }: ScrapeFormProps) {
  const [citySlug, setCitySlug] = useState(cities[0]?.slug ?? "");
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [summary, setSummary] = useState<DoneEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleEvent(event: ScrapeEvent) {
    switch (event.type) {
      case "info":
        setLog((prev) => [...prev, event.message]);
        break;
      case "progress":
        setLog((prev) => [
          ...prev,
          event.status === "ok"
            ? `[${event.index}/${event.total}] ✓ ${event.name}`
            : `[${event.index}/${event.total}] ✗ ${event.name} — ${event.error}`,
        ]);
        break;
      case "done":
        setSummary(event);
        break;
      case "error":
        setError(event.message);
        break;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (running || !citySlug) return;

    setRunning(true);
    setLog([]);
    setSummary(null);
    setError(null);

    try {
      const res = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ city: citySlug }),
      });

      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `İstek başarısız oldu (HTTP ${res.status}).`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          handleEvent(JSON.parse(line) as ScrapeEvent);
        }
      }

      if (buffer.trim()) {
        handleEvent(JSON.parse(buffer) as ScrapeEvent);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bilinmeyen bir hata oluştu.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          value={citySlug}
          onChange={(e) => setCitySlug(e.target.value)}
          disabled={running}
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        >
          {cities.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={running || !citySlug}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {running ? "Taranıyor…" : "Veri Topla"}
        </button>
      </div>

      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Her tarama, seçilen şehirden en fazla 20 firmayı listeler ve isim/adres/sektör
        bilgilerini mevcut listeyle birleştirir. Kaynak siteyi yormamak için istekler
        arasında bekleme uygulanır; bu yüzden işlem ~1 dakika sürebilir.
      </p>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}

      {summary && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          {summary.city}: {summary.totalFound} firma tarandı — {summary.added} yeni eklendi,{" "}
          {summary.updated} güncellendi. Listede şimdi toplam {summary.total} firma var.
        </p>
      )}

      {log.length > 0 && (
        <pre className="max-h-80 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-4 text-xs leading-relaxed whitespace-pre-wrap text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {log.join("\n")}
        </pre>
      )}
    </form>
  );
}
