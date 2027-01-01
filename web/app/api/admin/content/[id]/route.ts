import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { executeSql } from "@/lib/db";
import { audit } from "@/lib/audit";
import { bumpDatabaseVersion } from "@/lib/content";

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await executeSql("DELETE FROM content_items WHERE id = ?", [id]);
  await bumpDatabaseVersion();
  await audit(admin.email, "delete", "content", id);
  return NextResponse.json({ ok: true });
}
