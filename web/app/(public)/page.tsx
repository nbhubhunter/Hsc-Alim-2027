import Link from "next/link";
import { ArrowRight, BookOpenCheck, CalendarClock, Download, FileCheck2, Globe2, LockKeyhole, Smartphone } from "lucide-react";
import { ContentList } from "@/components/ContentList";
import { getAppSettings, getContentItems, getQuestionItems } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let items: Awaited<ReturnType<typeof getContentItems>> = [];
  let questionCount = 0;
  let apkUrl = "";
  let databaseReady = false;
  try {
    const [content, questions, settings] = await Promise.all([getContentItems(), getQuestionItems(), getAppSettings()]);
    items = content;
    questionCount = questions.length;
    apkUrl = settings.apkUrl;
    databaseReady = true;
  } catch {
    databaseReady = false;
  }

  return (
    <>
      <section className="mx-auto max-w-7xl px-5 pb-14 pt-12 lg:px-8 lg:pb-20 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-4 py-2 text-xs font-bold text-brand-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> HSC · ALIM · 2027
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.25] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              বোর্ডের প্রয়োজনীয় তথ্য,<br /><span className="bg-gradient-to-r from-brand-600 to-teal-600 bg-clip-text text-transparent">এক জায়গায়।</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
              HSC ও Alim 2027-এর নোটিস, সিলেবাস, রুটিন এবং ফলাফল সংক্রান্ত অফিসিয়াল উৎস। বাংলা ও ইংরেজিতে, অফলাইন ব্যবহারের জন্য Android অ্যাপে।
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/notices" className="btn-primary !px-5 !py-3">তথ্য দেখুন <ArrowRight size={17} /></Link>
              {apkUrl ? (
                <a href={apkUrl} target="_blank" rel="noreferrer" className="btn-secondary !px-5 !py-3"><Download size={17} /> Android অ্যাপ</a>
              ) : (
                <Link href="/sources" className="btn-secondary !px-5 !py-3"><Globe2 size={17} /> অফিসিয়াল উৎস</Link>
              )}
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-2"><FileCheck2 size={16} className="text-brand-600" /> উৎস-ভিত্তিক তথ্য</span>
              <span className="inline-flex items-center gap-2"><Smartphone size={16} className="text-brand-600" /> অফলাইন cache</span>
              <span className="inline-flex items-center gap-2"><LockKeyhole size={16} className="text-brand-600" /> নিরাপদে রেকর্ড ব্যবস্থাপনা</span>
            </div>
          </div>

          <div className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/10 blur-2xl" />
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">লাইভ কন্টেন্ট</p>
              <h2 className="mt-2 text-xl font-bold text-ink">প্রকাশিত তথ্যের সারসংক্ষেপ</h2>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white bg-white/70 p-4">
                  <BookOpenCheck className="text-brand-600" size={22} />
                  <p className="mt-4 text-3xl font-extrabold text-ink">{databaseReady ? items.length : "—"}</p>
                  <p className="mt-1 text-xs text-slate-500">প্রকাশিত তথ্য</p>
                </div>
                <div className="rounded-2xl border border-white bg-white/70 p-4">
                  <CalendarClock className="text-teal-600" size={22} />
                  <p className="mt-4 text-3xl font-extrabold text-ink">{databaseReady ? questionCount : "—"}</p>
                  <p className="mt-1 text-xs text-slate-500">সংরক্ষিত প্রশ্ন</p>
                </div>
              </div>
              <div className="mt-5 rounded-2xl bg-slate-900 p-5 text-white">
                <p className="text-sm font-semibold">ভুল তথ্য নয়, যাচাইযোগ্য তথ্য</p>
                <p className="mt-2 text-xs leading-6 text-slate-300">যেখানে অফিসিয়াল নিশ্চয়তা নেই, সেখানে তথ্য “যাচাই অপেক্ষমাণ” হিসেবে চিহ্নিত করা হয়।</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600">Latest updates</p>
            <h2 className="mt-2 text-2xl font-extrabold text-ink">সাম্প্রতিক নোটিস</h2>
          </div>
          <Link href="/notices" className="hidden items-center gap-1 text-sm font-semibold text-brand-600 sm:inline-flex">সব দেখুন <ArrowRight size={15} /></Link>
        </div>
        {!databaseReady ? (
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm leading-7 text-amber-800">
            ওয়েবসাইটের ডাটাবেজ এখনো সংযুক্ত করা হয়নি। অ্যাডমিন সেটআপ সম্পূর্ণ হলে এখানে আসল প্রকাশিত তথ্য দেখা যাবে; ডেমো রেকর্ড যোগ করা হয়নি।
          </div>
        ) : <ContentList items={items.slice(0, 3)} />}
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { href: "/syllabus", icon: BookOpenCheck, title: "সিলেবাস", text: "বিষয়ভিত্তিক সিলেবাস ও বোর্ডের প্রকাশিত উৎস।" },
            { href: "/routine", icon: CalendarClock, title: "পরীক্ষার রুটিন", text: "অফিশিয়াল রুটিন প্রকাশের তথ্য ও উৎস।" },
            { href: "/result", icon: FileCheck2, title: "ফলাফল", text: "বোর্ডের অফিসিয়াল ফলাফল পোর্টালে যাওয়ার পথ।" }
          ].map(({ href, icon: Icon, title, text }) => (
            <Link key={href} href={href} className="glass group rounded-3xl p-6 transition hover:-translate-y-1 hover:shadow-soft">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><Icon size={23} /></span>
              <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-500">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">বিস্তারিত <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
