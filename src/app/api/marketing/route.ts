import { NextResponse } from "next/server";
import { getSettings } from "@/lib/db";
import { cleanMarketing } from "@/lib/marketing";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSettings();
  return NextResponse.json(cleanMarketing(s?.marketing));
}
