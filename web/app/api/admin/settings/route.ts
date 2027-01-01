import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation";
import { getAppSettings, setAppSetting } from "@/lib/content";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ settings: await getAppSettings() });
}

export async function PUT(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = settingsSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const settings = parsed.data;
  const current = await getAppSettings();
  if (settings.databaseVersion < current.databaseVersion) {
    return NextResponse.json({ error: "Database version cannot be rolled back." }, { status: 400 });
  }
  if (settings.apkUrl && !settings.apkUrl.startsWith("https://")) {
    return NextResponse.json({ error: "APK URL must use HTTPS." }, { status: 400 });
  }
  const now = Date.now();
  await Promise.all([
    setAppSetting("database_version", String(settings.databaseVersion)),
    setAppSetting("maintenance_mode", String(settings.maintenanceMode)),
    setAppSetting("apk_url", settings.apkUrl),
    setAppSetting("site_name", settings.siteName),
    setAppSetting("last_published_at", String(now))
  ]);
  await audit(admin.email, "update", "settings", "app");
  return NextResponse.json({ settings: await getAppSettings() });
}
