import type { Company } from "@/types/company";
import CompanyCard from "@/components/CompanyCard";

export default function CompanyList({
  companies,
  loading,
}: {
  companies: Company[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <p className="mt-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Yükleniyor...
      </p>
    );
  }

  if (companies.length === 0) {
    return (
      <p className="mt-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Aramanızla eşleşen firma bulunamadı.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {companies.map((company) => (
        <CompanyCard key={company.id} company={company} />
      ))}
    </div>
  );
}
