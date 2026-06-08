import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { Company } from "@/types/company";

const DATA_DIR = join(process.cwd(), "data");
const SCRAPED_PATH = join(DATA_DIR, "companies.json");
const SAMPLE_PATH = join(DATA_DIR, "companies.sample.json");

let cache: Company[] | null = null;

function loadCompanies(): Company[] {
  if (cache) return cache;

  const path = existsSync(SCRAPED_PATH) ? SCRAPED_PATH : SAMPLE_PATH;
  cache = JSON.parse(readFileSync(path, "utf-8")) as Company[];
  return cache;
}

export function getAllCompanies(): Company[] {
  return loadCompanies();
}

export function getSectors(): string[] {
  const sectors = new Set(loadCompanies().map((c) => c.sector));
  return Array.from(sectors).sort((a, b) => a.localeCompare(b, "tr"));
}

export function getCities(): string[] {
  const cities = new Set(loadCompanies().map((c) => c.city));
  return Array.from(cities).sort((a, b) => a.localeCompare(b, "tr"));
}

export interface CompanyFilters {
  query?: string;
  sector?: string;
  city?: string;
}

function normalize(value: string): string {
  return value.toLocaleLowerCase("tr").trim();
}

export interface MergeResult {
  companies: Company[];
  added: number;
  updated: number;
}

/**
 * Yeni taranan firmaları mevcut veri setiyle `id`'ye göre birleştirir (upsert),
 * sonucu `data/companies.json`'a yazar ve önbelleği günceller. Mevcut kayıtların
 * üzerine yazmaz; yalnızca aynı id'ye sahip kayıtları günceller, yenilerini ekler.
 */
export function mergeCompanies(newCompanies: Company[]): MergeResult {
  const existing = loadCompanies();
  const byId = new Map(existing.map((company) => [company.id, company]));

  let added = 0;
  let updated = 0;
  for (const company of newCompanies) {
    if (byId.has(company.id)) {
      updated += 1;
    } else {
      added += 1;
    }
    byId.set(company.id, company);
  }

  const merged = Array.from(byId.values());
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(SCRAPED_PATH, JSON.stringify(merged, null, 2), "utf-8");
  cache = merged;

  return { companies: merged, added, updated };
}

export function searchCompanies(filters: CompanyFilters): Company[] {
  const { query, sector, city } = filters;
  const normalizedQuery = query ? normalize(query) : "";

  return loadCompanies().filter((company) => {
    if (sector && company.sector !== sector) return false;
    if (city && company.city !== city) return false;
    if (
      normalizedQuery &&
      !normalize(company.name).includes(normalizedQuery) &&
      !normalize(company.sector).includes(normalizedQuery) &&
      !normalize(company.city).includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });
}
