interface SearchBarProps {
  query: string;
  sector: string;
  city: string;
  sectors: string[];
  cities: string[];
  onQueryChange: (value: string) => void;
  onSectorChange: (value: string) => void;
  onCityChange: (value: string) => void;
}

export default function SearchBar({
  query,
  sector,
  city,
  sectors,
  cities,
  onQueryChange,
  onSectorChange,
  onCityChange,
}: SearchBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Firma adı, sektör veya şehir ara..."
        className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      />
      <select
        value={sector}
        onChange={(e) => onSectorChange(e.target.value)}
        className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      >
        <option value="">Tüm sektörler</option>
        {sectors.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <select
        value={city}
        onChange={(e) => onCityChange(e.target.value)}
        className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      >
        <option value="">Tüm şehirler</option>
        {cities.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </div>
  );
}
