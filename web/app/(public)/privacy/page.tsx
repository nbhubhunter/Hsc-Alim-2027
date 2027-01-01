import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "গোপনীয়তা" };

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Privacy & security" title="গোপনীয়তা ও নিরাপত্তা" description="ছাত্র/ছাত্রীর তথ্যের গোপনীয়তা, সম্মতি ও অ্যাডমিন প্রবেশাধিকারের নীতি।" />
      <section className="mx-auto grid max-w-4xl gap-5 px-5 lg:px-8">
        {[
          ["শিক্ষার্থীর তথ্য", "নাম, Roll, Registration Number এবং ফলাফল শুধু অনুমোদিত অ্যাডমিনের জন্য সংরক্ষিত। এগুলো public website বা public API-তে প্রকাশ করা হয় না।"],
          ["সম্মতি", "শিক্ষার্থী বা অভিভাবকের নথিভুক্ত সম্মতি ছাড়া নতুন student record সংরক্ষণ করার অনুমোদন নেই। অ্যাডমিন ফর্মে স্পষ্ট সম্মতি নিশ্চিত করতে হয়।"],
          ["লগইন নিরাপত্তা", "অ্যাডমিন session HTTP-only, Secure এবং SameSite cookie-তে রাখা হয়। password plaintext বা source control-এ সংরক্ষণ করা হয় না।"],
          ["Android অ্যাপ", "অ্যাপ কেবল public content সিঙ্ক করে। admin password, session token বা student database credentials অ্যাপে অন্তর্ভুক্ত করা হবে না।"]
        ].map(([title, body]) => <article key={title} className="glass rounded-2xl p-6"><h2 className="font-bold text-ink">{title}</h2><p className="mt-2 text-sm leading-7 text-slate-600">{body}</p></article>)}
      </section>
    </>
  );
}
