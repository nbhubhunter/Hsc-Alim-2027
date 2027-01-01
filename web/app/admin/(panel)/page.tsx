import Link from "next/link";
import { ArrowRight, FileText, HelpCircle, Users } from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { getSession } from "@/lib/auth";
import { contentStats } from "@/lib/students";
import { recentStudents } from "@/lib/students";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await getSession();
  const [stats, students] = await Promise.all([contentStats(), recentStudents()]);
  const cards = [
    { label: "প্রকাশিত কন্টেন্ট", value: stats.content, href: "/admin/content", icon: FileText, color: "bg-brand-50 text-brand-600" },
    { label: "সংরক্ষিত প্রশ্ন", value: stats.questions, href: "/admin/questions", icon: HelpCircle, color: "bg-teal-50 text-teal-600" },
    { label: "শিক্ষার্থীর রেকর্ড", value: stats.students, href: "/admin/students", icon: Users, color: "bg-amber-50 text-amber-600" }
  ];
  return (
    <>
      <AdminPageHeader title={`স্বাগতম, ${session?.name || "Admin"}`} description="আসল ডেটার সারসংক্ষেপ ও দ্রুত ব্যবস্থাপনা।" />
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, href, icon: Icon, color }) => <Link key={label} href={href} className="glass rounded-2xl p-5"><span className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}><Icon size={20} /></span><p className="mt-5 text-3xl font-extrabold text-ink">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></Link>)}
      </div>
      <section className="glass mt-7 rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between"><h2 className="font-bold text-ink">সাম্প্রতিক শিক্ষার্থী</h2><Link href="/admin/students" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600">সব দেখুন <ArrowRight size={13} /></Link></div>
        {students.length ? <div className="mt-4 divide-y divide-slate-100">{students.map((student) => <div key={student.id} className="flex flex-wrap items-center gap-3 py-3 text-sm"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 font-bold text-brand-600">{student.studentName.charAt(0)}</span><div><p className="font-semibold text-slate-700">{student.studentName}</p><p className="text-xs text-slate-400">{student.examType} · {student.board}</p></div><span className="ml-auto text-xs text-slate-500">Roll: {student.rollNumber}</span></div>)}</div> : <p className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">এখনও কোনো আসল শিক্ষার্থী রেকর্ড নেই। নতুন রেকর্ড যোগ করার আগে সম্মতি নিশ্চিত করুন।</p>}
      </section>
    </>
  );
}
