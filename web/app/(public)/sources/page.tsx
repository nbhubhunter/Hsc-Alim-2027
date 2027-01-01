import type { Metadata } from "next";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ContentList } from "@/components/ContentList";
import { publicItems } from "@/lib/public-content";

export const metadata: Metadata = { title: "অফিসিয়াল উৎস" };
export const dynamic = "force-dynamic";

const officialLinks = [
  { name: "মাদ্রাসা শিক্ষা বোর্ড", url: "https://bmeb.gov.bd/", description: "Alim সম্পর্কিত বিজ্ঞপ্তি ও ফলাফল" },
  { name: "শিক্ষা বোর্ড, বাংলাদেশ", url: "https://www.educationboard.gov.bd/", description: "HSC বোর্ড তথ্য ও গ্রেডিং ব্যবস্থা" },
  { name: "ফলাফল পোর্টাল", url: "https://eduboardresults.gov.bd/", description: "বোর্ডের ফলাফল প্রকাশের পোর্টাল" },
  { name: "এনসিটিবি", url: "https://nctb.gov.bd/", description: "পাঠ্যপুস্তক ও শিক্ষাক্রমের উৎস" }
];

export default async function SourcesPage() {
  const items = await publicItems("source");
  return (
    <>
      <PageHero eyebrow="Trusted sources" title="অফিসিয়াল উৎস" description="অনানুষ্ঠানিক তথ্যের চেয়ে বোর্ডের সরাসরি প্রকাশনাকে অগ্রাধিকার দেওয়া হয়েছে। লিঙ্ক খুলে সর্বশেষ বিজ্ঞপ্তি যাচাই করুন।" />
      <section className="mx-auto grid max-w-6xl gap-4 px-5 sm:grid-cols-2 lg:px-8">
        {officialLinks.map((link) => (
          <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="glass group rounded-2xl p-5 transition hover:border-brand-100">
            <div className="flex items-start justify-between gap-3">
              <ShieldCheck className="text-emerald-600" size={22} />
              <ExternalLink size={16} className="text-slate-400 transition group-hover:text-brand-600" />
            </div>
            <h2 className="mt-4 font-bold text-ink">{link.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{link.description}</p>
          </a>
        ))}
      </section>
      <section className="mx-auto mt-12 max-w-5xl px-5 lg:px-8">
        <h2 className="mb-5 text-xl font-bold text-ink">প্রকাশিত অতিরিক্ত উৎস</h2>
        <ContentList items={items} />
      </section>
    </>
  );
}
