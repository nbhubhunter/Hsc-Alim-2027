import Link from "next/link";
import { GraduationCap, Menu } from "lucide-react";

const links = [
  { href: "/notices", label: "নোটিস" },
  { href: "/syllabus", label: "সিলেবাস" },
  { href: "/routine", label: "রুটিন" },
  { href: "/result", label: "ফলাফল" },
  { href: "/gpa", label: "জিপিএ" },
  { href: "/sources", label: "উৎস" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl h-[72px] items-center gap-5 px-5 py-3 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="HSC Alim 2027 হোম">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/20">
            <GraduationCap size={24} />
          </span>
          <span>
            <span className="block text-base font-extrabold tracking-tight text-ink">HSC/Alim 2027</span>
            <span className="block text-[11px] font-medium text-slate-500">এক জায়গায় প্রয়োজনীয় তথ্য</span>
          </span>
        </Link>
        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="প্রধান নেভিগেশন">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-700">
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/admin/login" className="btn-secondary ml-auto !px-3.5 lg:ml-2">অ্যাডমিন</Link>
        <details className="relative lg:hidden">
          <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-xl border border-slate-200 bg-white text-slate-700" aria-label="মেনু খুলুন">
            <Menu size={20} />
          </summary>
          <nav className="absolute right-0 top-12 grid w-52 gap-1 rounded-2xl border border-slate-100 bg-white p-3 shadow-soft" aria-label="মোবাইল নেভিগেশন">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50">
                {link.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
