import type { Company } from "@/types/company";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  twitter: "Twitter/X",
};

export default function CompanyCard({ company }: { company: Company }) {
  const socialEntries = Object.entries(company.social ?? {}).filter(
    ([, url]) => Boolean(url)
  );

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          {company.name}
        </h3>
        <span className="shrink-0 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          {company.sector}
        </span>
      </div>

      <dl className="mt-3 space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
        <div className="flex gap-2">
          <dt className="font-medium text-zinc-500 dark:text-zinc-500">Adres:</dt>
          <dd>
            {company.address}, {company.city}
          </dd>
        </div>
        {company.phone && (
          <div className="flex gap-2">
            <dt className="font-medium text-zinc-500 dark:text-zinc-500">Telefon:</dt>
            <dd>{company.phone}</dd>
          </div>
        )}
      </dl>

      {(company.website || socialEntries.length > 0) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {company.website && (
            <a
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-50 dark:hover:text-zinc-50"
            >
              Web Sitesi
            </a>
          )}
          {socialEntries.map(([platform, url]) => (
            <a
              key={platform}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-zinc-300 px-3 py-1 text-xs font-medium text-zinc-700 hover:border-zinc-900 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-50 dark:hover:text-zinc-50"
            >
              {SOCIAL_LABELS[platform] ?? platform}
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
