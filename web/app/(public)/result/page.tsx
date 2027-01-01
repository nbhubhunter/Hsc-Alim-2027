import type { Metadata } from "next";
import { ExternalLink, FileCheck2, ShieldAlert } from "lucide-react";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "ফলাফল" };

const steps = [
  "বোর্ডের অফিসিয়াল ফলাফল পোর্টাল খুলুন।",
  "পরীক্ষা ও বছর নির্বাচন করুন।",
  "আপনার Roll ও Registration Number সাবধানে লিখুন।",
  "ফলাফল দেখে প্রয়োজনে অফিসিয়াল মার্কশিটের জন্য বোর্ডের নির্দেশনা অনুসরণ করুন।"
];

export default function ResultPage() {
  return (
    <>
      <PageHero eyebrow="Official results" title="HSC ও Alim ফলাফল" description="এই সাইটে কোনো শিক্ষার্থী বা রোল নম্বর publicভাবে প্রকাশ করা হয় না। ফলাফল দেখতে অফিসিয়াল বোর্ড পোর্টাল ব্যবহার করুন।" />
      <section className="mx-auto grid max-w-5xl gap-6 px-5 lg:grid-cols-[1fr_.8fr] lg:px-8">
        <div className="glass rounded-3xl p-7">
          <FileCheck2 className="text-brand-600" size={28} />
          <h2 className="mt-4 text-xl font-bold text-ink">ফলাফল দেখার ধাপ</h2>
          <ol className="mt-5 grid gap-4">
            {steps.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-7 text-slate-600"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">{index + 1}</span>{step}</li>)}
          </ol>
          <a href="https://eduboardresults.gov.bd/" target="_blank" rel="noreferrer" className="btn-primary mt-7">অফিসিয়াল ফলাফল পোর্টাল <ExternalLink size={16} /></a>
        </div>
        <aside className="rounded-3xl border border-amber-200 bg-amber-50 p-7 text-amber-900">
          <ShieldAlert size={25} />
          <h2 className="mt-4 text-lg font-bold">গুরুত্বপূর্ণ</h2>
          <p className="mt-3 text-sm leading-7">ফলাফলের তারিখ বা প্রকাশ নিয়ে যাচাই না হওয়া দাবি এখানে দেওয়া হয়নি। বোর্ডের নোটিসই চূড়ান্ত উৎস।</p>
          <a href="https://bmeb.gov.bd/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-bold underline">Alim বোর্ড সাইট <ExternalLink size={14} /></a>
        </aside>
      </section>
    </>
  );
}
