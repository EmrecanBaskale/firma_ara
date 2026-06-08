import Link from "next/link";
import { getAllCompanies, getCities, getSectors } from "@/lib/companies";
import CompanySearch from "@/components/CompanySearch";

export default function Home() {
  const companies = getAllCompanies();
  const sectors = getSectors();
  const cities = getCities();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12 sm:py-16">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Firma Ara
            </h1>
            <Link
              href="/veri-topla"
              className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Veri Topla →
            </Link>
          </div>
          <p className="text-zinc-600 dark:text-zinc-400">
            İsim, sektör veya şehre göre firma arayın.
          </p>
        </header>

        <CompanySearch
          initialCompanies={companies}
          sectors={sectors}
          cities={cities}
        />
      </main>
    </div>
  );
}
