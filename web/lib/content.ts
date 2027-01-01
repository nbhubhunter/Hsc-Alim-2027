import "server-only";

import { selectRows } from "./db";
import type { AppSettings, ContentItem, QuestionItem, QuestionOption } from "./types";

type DbRow = Record<string, unknown>;

const text = (value: unknown) => value == null ? "" : String(value);
const number = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const boolean = (value: unknown) => value === true || value === 1 || value === "1";

export function mapContentItem(row: DbRow): ContentItem {
  return {
    id: text(row.id),
    type: text(row.type),
    category: text(row.category) || "General",
    titleBn: text(row.title_bn),
    titleEn: text(row.title_en),
    summaryBn: text(row.summary_bn),
    summaryEn: text(row.summary_en),
    bodyBn: text(row.body_bn),
    bodyEn: text(row.body_en),
    date: text(row.date),
    sourceUrl: text(row.source_url),
    verified: boolean(row.verified),
    cachedAt: number(row.cached_at)
  };
}

export function mapQuestionItem(row: DbRow): QuestionItem {
  let options: QuestionOption[] = [];
  try {
    const parsed: unknown = JSON.parse(text(row.options_json) || "[]");
    if (Array.isArray(parsed)) {
      options = parsed.map((option) => ({
        bn: text((option as DbRow)?.bn),
        en: text((option as DbRow)?.en)
      }));
    }
  } catch {
    options = [];
  }
  return {
    id: text(row.id),
    subject: text(row.subject),
    questionBn: text(row.question_bn),
    questionEn: text(row.question_en),
    options,
    correctOption: number(row.correct_option),
    explanationBn: text(row.explanation_bn),
    explanationEn: text(row.explanation_en),
    sourceUrl: text(row.source_url)
  };
}

export async function getContentItems(type?: string): Promise<ContentItem[]> {
  const rows = type
    ? await selectRows<DbRow>("SELECT * FROM content_items WHERE type = ? ORDER BY date DESC, title_bn ASC", [type])
    : await selectRows<DbRow>("SELECT * FROM content_items ORDER BY date DESC, title_bn ASC");
  return rows.map(mapContentItem);
}

export async function getQuestionItems(): Promise<QuestionItem[]> {
  const rows = await selectRows<DbRow>("SELECT * FROM questions ORDER BY subject ASC, id ASC");
  return rows.map(mapQuestionItem);
}

export async function getAppSettings(): Promise<AppSettings> {
  const rows = await selectRows<DbRow>("SELECT key, value, updated_at FROM app_settings");
  const values = new Map(rows.map((row) => [text(row.key), text(row.value)]));
  return {
    databaseVersion: number(values.get("database_version"), 1),
    lastPublishedAt: number(values.get("last_published_at")),
    maintenanceMode: values.get("maintenance_mode") === "true",
    apkUrl: values.get("apk_url") ?? "",
    siteName: values.get("site_name") ?? "HSC/Alim 2027"
  };
}

export async function getPublicPayload() {
  const [items, questions, settings] = await Promise.all([
    getContentItems(),
    getQuestionItems(),
    getAppSettings()
  ]);
  return {
    version: settings.databaseVersion,
    updatedAt: settings.lastPublishedAt ? new Date(settings.lastPublishedAt).toISOString() : new Date(0).toISOString(),
    maintenanceMode: settings.maintenanceMode,
    apkUrl: settings.apkUrl,
    siteName: settings.siteName,
    items,
    questions
  };
}

export async function setAppSetting(key: string, value: string) {
  const { executeSql } = await import("./db");
  await executeSql(
    `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [key, value, Date.now()]
  );
}

/** Keep versions within the Android Int range and make every publish observable. */
export async function bumpDatabaseVersion(): Promise<number> {
  const current = await getAppSettings();
  const next = current.databaseVersion + 1;
  const now = Date.now();
  await setAppSetting("database_version", String(next));
  await setAppSetting("last_published_at", String(now));
  return next;
}
