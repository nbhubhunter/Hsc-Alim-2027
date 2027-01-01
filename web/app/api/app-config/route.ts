import { NextResponse } from "next/server";
import { getAppSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getAppSettings();
    return NextResponse.json({
      databaseVersion: settings.databaseVersion,
      maintenanceMode: settings.maintenanceMode,
      apkUrl: settings.apkUrl,
      siteName: settings.siteName
    }, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch {
    return NextResponse.json({ error: "App configuration is unavailable" }, { status: 503 });
  }
}
