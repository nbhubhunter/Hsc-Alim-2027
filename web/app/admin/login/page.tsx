import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "অ্যাডমিন লগইন", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-3 font-bold"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-600"><GraduationCap /></span>HSC/Alim 2027</Link>
        <div className="relative max-w-lg">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-100">Secure administration</p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight">শিক্ষার্থীর তথ্যের<br />নিরাপদ ব্যবস্থাপনা।</h1>
          <p className="mt-5 leading-8 text-slate-300">প্রকাশিত কন্টেন্ট নিয়ন্ত্রণ করুন এবং নথিভুক্ত সম্মতিসহ শিক্ষার্থীর রেকর্ড দেখুন।</p>
        </div>
        <p className="relative text-xs text-slate-400">Authorized administrators only · All actions are audit logged</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-3 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white"><GraduationCap size={22} /></span><span className="font-bold text-ink">HSC/Alim 2027</span></Link>
          <div className="glass rounded-[2rem] p-7 sm:p-9">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><ShieldCheck size={25} /></span>
            <h2 className="mt-5 text-2xl font-extrabold text-ink">অ্যাডমিন প্যানেলে প্রবেশ</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">শুধু অনুমোদিত অ্যাডমিনের জন্য।</p>
            <LoginForm />
          </div>
          <Link href="/" className="mt-6 block text-center text-sm font-medium text-slate-500 hover:text-brand-600">← পাবলিক ওয়েবসাইটে ফিরুন</Link>
        </div>
      </section>
    </main>
  );
}
