import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { GpaCalculator } from "@/components/GpaCalculator";

export const metadata: Metadata = { title: "জিপিএ ক্যালকুলেটর" };

export default function GpaPage() {
  return <><PageHero eyebrow="Offline-friendly estimate" title="GPA ক্যালকুলেটর" description="গ্রেড দিয়ে আনুমানিক GPA দেখুন। কোনো grade বা শিক্ষার্থী তথ্য সার্ভারে সংরক্ষণ করা হয় না।" /><section className="mx-auto max-w-6xl px-5 lg:px-8"><GpaCalculator /></section></>;
}
