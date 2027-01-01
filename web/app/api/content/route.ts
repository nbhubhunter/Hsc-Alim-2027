import { NextRequest, NextResponse } from "next/server";
import { getPublicPayload } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const databaseVersion = Number(request.nextUrl.searchParams.get("version") || 0);
  const payload = await getPublicPayload();
  if (databaseVersion === payload.version) {
    return NextResponse.json({ version: payload.version, changed: false });
  }
  return NextResponse.json({ ...payload, changed: true });
}
