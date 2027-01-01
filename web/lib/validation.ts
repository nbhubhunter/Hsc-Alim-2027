import { z } from "zod";

const text = (max = 5000) => z.string().trim().max(max);
const httpsUrl = z.string().url().max(2000).refine(
  (value) => value.startsWith("https://"),
  { message: "Only HTTPS links are allowed." }
);
const optionalHttpsUrl = z.union([z.literal(""), httpsUrl]).default("");

export const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(200)
});

export const contentSchema = z.object({
  id: text(120).optional().default(""),
  type: z.enum(["notice", "syllabus", "routine", "service", "source"]),
  category: text(80).default("General"),
  titleBn: text(300).min(1),
  titleEn: text(300).min(1),
  summaryBn: text(1000).default(""),
  summaryEn: text(1000).default(""),
  bodyBn: text(10000).default(""),
  bodyEn: text(10000).default(""),
  date: text(40).default(""),
  sourceUrl: optionalHttpsUrl,
  verified: z.boolean().default(false)
});

export const questionSchema = z.object({
  id: text(120).optional().default(""),
  subject: text(100).min(1),
  questionBn: text(3000).min(1),
  questionEn: text(3000).min(1),
  options: z.array(z.object({ bn: text(1000).min(1), en: text(1000).min(1) })).length(4),
  correctOption: z.number().int().min(0).max(3),
  explanationBn: text(5000).default(""),
  explanationEn: text(5000).default(""),
  sourceUrl: optionalHttpsUrl
});

export const studentSchema = z.object({
  id: text(120).optional().default(""),
  studentName: text(160).min(1),
  rollNumber: z.string().trim().regex(/^[0-9A-Za-z-]{3,24}$/, "Invalid roll number"),
  registrationNumber: z.string().trim().regex(/^[0-9A-Za-z-]{5,30}$/, "Invalid registration number"),
  board: text(100).min(1),
  examYear: z.coerce.number().int().min(2020).max(2100),
  examType: z.enum(["HSC", "Alim"]),
  resultStatus: text(100).default(""),
  gpa: z.union([z.literal(""), z.coerce.number().min(0).max(5)]).optional().default(""),
  institutionEiinf: text(40).default(""),
  consentConfirmed: z.literal(true, { errorMap: () => ({ message: "Documented student/guardian consent is required." }) })
});

export const settingsSchema = z.object({
  databaseVersion: z.coerce.number().int().min(1).max(1000000),
  maintenanceMode: z.boolean(),
  apkUrl: optionalHttpsUrl,
  siteName: text(120).min(1)
});
