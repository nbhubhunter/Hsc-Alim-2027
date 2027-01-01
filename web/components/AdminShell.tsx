"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FileText, GraduationCap, HelpCircle, History, LayoutDashboard, LogOut, Menu, Settings, Users, X } from "lucide-react";
import type { AdminSession } from "@/lib/types";

const navigation = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/admin/content", label: "কন্টেন্ট", icon: FileText },
  { href: "/admin/questions", label: "প্রশ্ন", icon: HelpCircle },
  { href: "/admin/students", label: "শিক্ষার্থী", icon: Users },
  { href: "/admin/audit", label: "অডিট লগ", icon: History },
  { href: "/admin/settings", label: "অ্যাপ নিয়ন্ত্রণ", icon: Settings }
];

export function AdminShell({ children, user }: { children: React.ReactNode; user: AdminSession }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50/80">
      {open && <button className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={() => setOpen(false)} aria-label="মেনু বন্ধ করুন" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white p-5 transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white"><GraduationCap size={23} /></span>
          <div><p className="font-extrabold text-ink">HSC/Alim 2027</p><p className="text-[11px] text-slate-400">Admin console</p></div>
          <button className="ml-auto rounded-lg p-2 text-slate-400 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>
        <nav className="mt-8 grid gap-1.5" aria-label="Admin navigation">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${active ? "bg-brand-50 text-brand-700" : "text-slate-500 hover:bg-slate-50 hover:text-ink"}`}><Icon size={18} />{label}</Link>;
          })}
        </nav>
        <div className="mt-auto border-t border-slate-100 pt-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="truncate text-xs font-semibold text-slate-700">{user.name}</p>
            <p className="mt-1 truncate text-[11px] text-slate-400">{user.email}</p>
          </div>
          <button onClick={logout} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600"><LogOut size={18} />লগআউট</button>
        </div>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-slate-200 bg-white/80 px-5 backdrop-blur-xl">
          <button className="mr-3 rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden" onClick={() => setOpen(true)} aria-label="Open admin menu"><Menu size={20} /></button>
          <p className="text-sm font-semibold text-slate-600">অ্যাডমিন প্যানেল</p>
          <Link href="/" target="_blank" className="ml-auto text-sm font-semibold text-brand-600 hover:text-brand-700">ওয়েবসাইট দেখুন ↗</Link>
        </header>
        <main className="p-5 sm:p-7 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
