import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { questionSchema } from "@/lib/validation";
import { executeSql } from "@/lib/db";
import { bumpDatabaseVersion, getQuestionItems } from "@/lib/content";
import { audit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ items: await getQuestionItems() });
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = questionSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const item = parsed.data;
  const id = item.id || crypto.randomUUID();
  const now = Date.now();
  await executeSql(
    `INSERT INTO questions (id, subject, question_bn, question_en, options_json, correct_option,
      explanation_bn, explanation_en, source_url, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET subject = excluded.subject, question_bn = excluded.question_bn,
      question_en = excluded.question_en, options_json = excluded.options_json, correct_option = excluded.correct_option,
      explanation_bn = excluded.explanation_bn, explanation_en = excluded.explanation_en,
      source_url = excluded.source_url, updated_at = excluded.updated_at`,
    [id, item.subject, item.questionBn, item.questionEn, JSON.stringify(item.options),
      item.correctOption, item.explanationBn, item.explanationEn, item.sourceUrl, now]
  );
  await bumpDatabaseVersion();
  await audit(admin.email, item.id ? "update" : "create", "question", id);
  return NextResponse.json({ ok: true, id });
}
