export type ContentItem = {
  id: string;
  type: string;
  category: string;
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  bodyBn: string;
  bodyEn: string;
  date: string;
  sourceUrl: string;
  verified: boolean;
  cachedAt: number;
};

export type QuestionOption = { bn: string; en: string };

export type QuestionItem = {
  id: string;
  subject: string;
  questionBn: string;
  questionEn: string;
  options: QuestionOption[];
  correctOption: number;
  explanationBn: string;
  explanationEn: string;
  sourceUrl: string;
};

export type StudentRecord = {
  id: string;
  studentName: string;
  rollNumber: string;
  registrationNumber: string;
  board: string;
  examYear: number;
  examType: string;
  resultStatus: string;
  gpa: number | null;
  institutionEiinf: string;
  consentStatus: "granted" | "pending" | "revoked";
  consentAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type AppSettings = {
  databaseVersion: number;
  lastPublishedAt: number;
  maintenanceMode: boolean;
  apkUrl: string;
  siteName: string;
};

export type AdminSession = { email: string; name: string };
