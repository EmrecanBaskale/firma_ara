import { NextRequest, NextResponse } from "next/server";
import { searchCompanies } from "@/lib/companies";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const results = searchCompanies({
    query: searchParams.get("q") ?? undefined,
    sector: searchParams.get("sector") ?? undefined,
    city: searchParams.get("city") ?? undefined,
  });

  return NextResponse.json({ results, total: results.length });
}
