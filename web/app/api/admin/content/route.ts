import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { contentSchema } from "@/lib/validation";
import { executeSql } from "@/lib/db";
import { bumpDatabaseVersion, getContentItems } from "@/lib/content";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: await getContentItems() });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = contentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const item = parsed.data;
  const id = item.id || crypto.randomUUID();
  const now = Date.now();
  await executeSql(
    `INSERT INTO content_items (
      id, type, category, title_bn, title_en, summary_bn, summary_en, body_bn, body_en,
      date, source_url, verified, cached_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET type = excluded.type, category = excluded.category,
      title_bn = excluded.title_bn, title_en = excluded.title_en, summary_bn = excluded.summary_bn,
      summary_en = excluded.summary_en, body_bn = excluded.body_bn, body_en = excluded.body_en,
      date = excluded.date, source_url = excluded.source_url, verified = excluded.verified,
      updated_at = excluded.updated_at`,
    [id, item.type, item.category, item.titleBn, item.titleEn, item.summaryBn, item.summaryEn,
      item.bodyBn, item.bodyEn, item.date, item.sourceUrl, item.verified ? 1 : 0, item.id ? now : 0, now]
  );
  const version = await bumpDatabaseVersion();
  await audit(admin.email, item.id ? "update" : "create", "content", id);
  return NextResponse.json({ ok: true, id, version }, { status: item.id ? 200 : 201 });
}
