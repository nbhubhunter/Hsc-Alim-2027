import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200/70 bg-white/60">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-ink"><GraduationCap className="text-brand-600" /> HSC/Alim 2027</div>
          <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
            অফিসিয়াল বিজ্ঞপ্তি যাচাই করে প্রকাশিত তথ্য বাংলায় ও ইংরেজিতে। ফলাফল, রুটিন বা সিলেবাসে ভুল থাকলে উৎসের সর্বশেষ তথ্য অনুসরণ করুন।
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">প্রস্তুতির সরঞ্জাম</h2>
          <div className="mt-3 grid gap-2 text-sm text-slate-500">
            <Link className="hover:text-brand-600" href="/syllabus">সিলেবাস</Link>
            <Link className="hover:text-brand-600" href="/routine">পরীক্ষার রুটিন</Link>
            <Link className="hover:text-brand-600" href="/gpa">জিপিএ গণনা</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold text-ink">গুরুত্বপূর্ণ</h2>
          <div className="mt-3 grid gap-2 text-sm text-slate-500">
            <Link className="hover:text-brand-600" href="/sources">অফিসিয়াল উৎস</Link>
            <Link className="hover:text-brand-600" href="/privacy">গোপনীয়তা</Link>
            <Link className="hover:text-brand-600" href="/admin/login">অ্যাডমিন লগইনে</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-200/70 px-5 py-4 text-center text-xs text-slate-400">
        HSC/Alim 2027 · অফিসিয়াল বোর্ড বিজ্ঞপ্তির জন্য সংশ্লিষ্ট বোর্ড ওয়েবসাইট দেখুন
      </div>
    </footer>
  );
}
