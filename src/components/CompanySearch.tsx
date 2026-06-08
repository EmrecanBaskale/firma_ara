"use client";

import { useEffect, useState } from "react";
import type { Company } from "@/types/company";
import SearchBar from "@/components/SearchBar";
import CompanyList from "@/components/CompanyList";

interface CompanySearchProps {
  initialCompanies: Company[];
  sectors: string[];
  cities: string[];
}

export default function CompanySearch({
  initialCompanies,
  sectors,
  cities,
}: CompanySearchProps) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [city, setCity] = useState("");
  const [companies, setCompanies] = useState(initialCompanies);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      setLoading(true);

      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (sector) params.set("sector", sector);
      if (city) params.set("city", city);

      fetch(`/api/companies?${params.toString()}`, { signal: controller.signal })
        .then((res) => res.json())
        .then((data: { results: Company[] }) => {
          setCompanies(data.results);
          setLoading(false);
        })
        .catch((err) => {
          if (err.name !== "AbortError") setLoading(false);
        });
    }, 250);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query, sector, city]);

  return (
    <div className="flex flex-col gap-6">
      <SearchBar
        query={query}
        sector={sector}
        city={city}
        sectors={sectors}
        cities={cities}
        onQueryChange={setQuery}
        onSectorChange={setSector}
        onCityChange={setCity}
      />
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {companies.length} firma bulundu
      </p>
      <CompanyList companies={companies} loading={loading} />
    </div>
  );
}
