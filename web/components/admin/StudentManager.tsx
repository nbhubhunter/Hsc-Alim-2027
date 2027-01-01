"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Save, Search, Trash2, UserRound, Users, X } from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import type { StudentRecord } from "@/lib/types";

const emptyForm = () => ({
  id: "", studentName: "", rollNumber: "", registrationNumber: "", board: "", examYear: "2027", examType: "HSC",
  resultStatus: "", gpa: "", institutionEiinf: "", consentConfirmed: false
});
type FormState = ReturnType<typeof emptyForm>;

export function StudentManager() {
  const [items, setItems] = useState<StudentRecord[]>([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm());
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async (search = query) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/students${search ? `?q=${encodeURIComponent(search)}` : ""}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Students could not be loaded");
      setItems(data.items); setError("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Students could not be loaded"); }
    finally { setLoading(false); }
  }, [query]);
  useEffect(() => { void load(""); }, []); // initial private list

  function edit(item: StudentRecord) {
    setForm({ id: item.id, studentName: item.studentName, rollNumber: item.rollNumber, registrationNumber: item.registrationNumber,
      board: item.board, examYear: String(item.examYear), examType: item.examType, resultStatus: item.resultStatus,
      gpa: item.gpa == null ? "" : String(item.gpa), institutionEiinf: item.institutionEiinf, consentConfirmed: false });
    setEditing(true); setMessage(""); window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch(form.id ? `/api/admin/students/${form.id}` : "/api/admin/students", {
        method: form.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Student could not be saved");
      setEditing(false); setForm(emptyForm()); setMessage("শিক্ষার্থীর আসল রেকর্ড সংরক্ষণ হয়েছে।"); await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Student could not be saved"); }
    finally { setSaving(false); }
  }

  async function remove(item: StudentRecord) {
    if (!window.confirm(`${item.studentName}-এর রেকর্ড স্থায়ীভাবে মুছে ফেলবেন?`)) return;
    const response = await fetch(`/api/admin/students/${item.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Delete failed"); return; }
    setMessage("রেকর্ড মুছে দেওয়া হয়েছে।"); await load();
  }

  function search(event: FormEvent) { event.preventDefault(); void load(query); }
  const set = (key: keyof FormState, value: string | boolean) => setForm((current) => ({ ...current, [key]: value }));

  return <>
    <AdminPageHeader title="শিক্ষার্থীর রেকর্ড" description="শুধু অনুমোদিত অ্যাডমিন দেখতে পাবেন। সংরক্ষণের আগে সম্মতি নিশ্চিত করুন।" action={!editing && <button className="btn-primary" onClick={() => { setForm(emptyForm()); setEditing(true); }}><Plus size={17} />নতুন রেকর্ড</button>} />
    {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {message && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}
    {editing ? <form onSubmit={save} className="glass rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between"><div><h2 className="font-bold text-ink">{form.id ? "রেকর্ড সম্পাদনা" : "নতুন শিক্ষার্থী রেকর্ড"}</h2><p className="mt-1 text-xs text-slate-400">এই তথ্য public website-এ প্রকাশ হবে না।</p></div><button type="button" onClick={() => setEditing(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close editor"><X size={20} /></button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">নাম / Student name *</span><input required className="admin-input" value={form.studentName} onChange={(e) => set("studentName", e.target.value)} /></label>
        <label><span className="label">Roll number *</span><input required className="admin-input" value={form.rollNumber} onChange={(e) => set("rollNumber", e.target.value)} /></label>
        <label><span className="label">Registration number *</span><input required className="admin-input" value={form.registrationNumber} onChange={(e) => set("registrationNumber", e.target.value)} /></label>
        <label><span className="label">বোর্ড / Board *</span><input required className="admin-input" value={form.board} onChange={(e) => set("board", e.target.value)} placeholder="যেমন: Dhaka" /></label>
        <label><span className="label">পরীক্ষা / Exam</span><select className="admin-input" value={form.examType} onChange={(e) => set("examType", e.target.value)}><option value="HSC">HSC</option><option value="Alim">Alim</option></select></label>
        <label><span className="label">Exam year *</span><input required type="number" min="2020" max="2100" className="admin-input" value={form.examYear} onChange={(e) => set("examYear", e.target.value)} /></label>
        <label><span className="label">ফলাফলের অবস্থা</span><input className="admin-input" value={form.resultStatus} onChange={(e) => set("resultStatus", e.target.value)} placeholder="Published / Pending" /></label>
        <label><span className="label">GPA (0–5, ঐচ্ছিক)</span><input type="number" step="0.01" min="0" max="5" className="admin-input" value={form.gpa} onChange={(e) => set("gpa", e.target.value)} /></label>
        <label className="sm:col-span-2"><span className="label">প্রতিষ্ঠানের EIIN</span><input className="admin-input" value={form.institutionEiinf} onChange={(e) => set("institutionEiinf", e.target.value)} /></label>
      </div>
      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"><input required type="checkbox" className="mt-1 h-4 w-4 accent-brand-600" checked={form.consentConfirmed} onChange={(e) => set("consentConfirmed", e.target.checked)} /><span><span className="block text-sm font-semibold text-amber-900">সম্মতি নিশ্চিত করেছি</span><span className="mt-1 block text-xs leading-5 text-amber-700">শিক্ষার্থী বা অভিভাবকের লিখিত/নথিভুক্ত সম্মতি আছে—এই বক্সটি শুধুমাত্র তখনই টিক দিন।</span></span></label>
      <div className="mt-6 flex gap-3"><button disabled={saving} className="btn-primary" type="submit"><Save size={16} />{saving ? "সংরক্ষণ হচ্ছে…" : "রেকর্ড সংরক্ষণ"}</button><button type="button" className="btn-secondary" onClick={() => setEditing(false)}>বাতিল</button></div>
    </form> : <>
      <form onSubmit={search} className="mb-5 flex max-w-lg gap-2"><div className="relative flex-1"><Search size={16} className="absolute left-3 top-3 text-slate-400" /><input className="admin-input !pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="নাম, Roll, Registration বা Board খুঁজুন" aria-label="Search students" /></div><button className="btn-secondary" type="submit">খুঁজুন</button></form>
      <section className="glass overflow-hidden rounded-2xl">
        {loading ? <p className="p-8 text-sm text-slate-500">রেকর্ড লোড হচ্ছে…</p> : items.length === 0 ? <div className="p-10 text-center"><Users className="mx-auto text-slate-300" size={34} /><p className="mt-4 text-sm text-slate-500">কোনো আসল শিক্ষার্থী রেকর্ড পাওয়া যায়নি। ডেমো তথ্য যোগ করা হয়নি।</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-5 py-4 font-semibold">শিক্ষার্থী</th><th className="px-4 py-4 font-semibold">Roll / Registration</th><th className="px-4 py-4 font-semibold">পরীক্ষা</th><th className="px-4 py-4 font-semibold">ফলাফল</th><th className="px-4 py-4 font-semibold">সম্মতি</th><th className="px-5 py-4 text-right font-semibold">ব্যবস্থা</th></tr></thead><tbody className="divide-y divide-slate-100">{items.map((item) => <tr key={item.id} className="align-middle"><td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-600"><UserRound size={17} /></span><div><p className="font-semibold text-ink">{item.studentName}</p><p className="mt-0.5 text-xs text-slate-400">{item.board} · {item.institutionEiinf || "EIIN নেই"}</p></div></div></td><td className="px-4 py-4"><p className="font-medium text-slate-700">{item.rollNumber}</p><p className="mt-1 text-xs text-slate-400">{item.registrationNumber}</p></td><td className="px-4 py-4"><p className="font-semibold text-slate-700">{item.examType} {item.examYear}</p><p className="mt-1 text-xs text-slate-400">GPA: {item.gpa ?? "—"}</p></td><td className="px-4 py-4 text-xs text-slate-500">{item.resultStatus || "—"}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.consentStatus === "granted" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{item.consentStatus === "granted" ? "Granted" : item.consentStatus}</span></td><td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={() => edit(item)} className="btn-secondary !px-3 !py-2"><Edit3 size={14} />সম্পাদনা</button><button onClick={() => void remove(item)} className="rounded-xl border border-red-100 p-2.5 text-red-500 hover:bg-red-50" aria-label="Delete student"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div>}
      </section>
    </>}
  </>;
}
