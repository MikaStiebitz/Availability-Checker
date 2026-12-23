import { NextRequest, NextResponse } from "next/server";
import { checkAll } from "@/lib/check";
import { cleanTlds } from "@/lib/domains";
import { cleanName } from "@/lib/util";

export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const name = cleanName(p.get("name") ?? "");
  if (!name) return NextResponse.json({ error: "name is required" }, { status: 400 });
  const tlds = cleanTlds(p.get("tlds")?.split(","));
  const country = p.get("country") ?? "de";
  return NextResponse.json(await checkAll(name, tlds, /^[a-z]{2}$/i.test(country) ? country : "de"));
}
