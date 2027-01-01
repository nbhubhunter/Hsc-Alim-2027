import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = { title: "সিলেবাস" };
export const dynamic = "force-dynamic";

export default function SyllabusPage() {
  return <ContentPage type="syllabus" eyebrow="Curriculum" title="HSC ও Alim সিলেবাস" description="বিষয় ও শ্রেণি অনুযায়ী প্রকাশিত সিলেবাস। অফিসিয়াল উৎস ছাড়া কোনো সিলেবাসকে যাচাইকৃত হিসেবে দেখানো হবে না।" />;
}
