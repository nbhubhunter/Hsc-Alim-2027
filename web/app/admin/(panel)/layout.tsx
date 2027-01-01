import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "অ্যাডমিন", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return <AdminShell user={session}>{children}</AdminShell>;
}
