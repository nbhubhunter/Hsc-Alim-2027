import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = { title: "নোটিস" };
export const dynamic = "force-dynamic";

export default function NoticesPage() {
  return <ContentPage type="notice" eyebrow="Board updates" title="অফিসিয়াল নোটিস" description="Board কর্তৃক প্রকাশিত বিজ্ঞপ্তি এখানে বাংলা ও ইংরেজিতে দেখা যাবে। প্রকাশিত তারিখ ও অফিসিয়াল উৎসের লিঙ্ক সঙ্গে থাকবে।" />;
}
