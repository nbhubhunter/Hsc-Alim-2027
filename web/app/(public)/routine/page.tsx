import type { Metadata } from "next";
import { ContentPage } from "@/components/ContentPage";

export const metadata: Metadata = { title: "পরীক্ষার রুটিন" };
export const dynamic = "force-dynamic";

export default function RoutinePage() {
  return <ContentPage type="routine" eyebrow="Exam schedule" title="পরীক্ষার রুটিন" description="HSC ও Alim 2027-এর অফিসিয়াল পরীক্ষার সময়সূচি এখানে প্রকাশিত হবে। বর্তমানে যাচাই না হওয়া রুটিনকে চূড়ান্ত বলে দেখানো হবে না।" />;
}
