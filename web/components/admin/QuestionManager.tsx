"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Edit3, HelpCircle, Plus, Save, Trash2, X } from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import type { QuestionItem, QuestionOption } from "@/lib/types";

const emptyForm = () => ({
  id: "", subject: "", questionBn: "", questionEn: "",
  options: Array.from({ length: 4 }, (): QuestionOption => ({ bn: "", en: "" })),
  correctOption: 0, explanationBn: "", explanationEn: "", sourceUrl: ""
});
type FormState = ReturnType<typeof emptyForm>;

export function QuestionManager() {
  const [items, setItems] = useState<QuestionItem[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/questions", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Questions could not be loaded");
      setItems(data.items);
      setError("");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Questions could not be loaded"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  function edit(item: QuestionItem) {
    setForm({ id: item.id, subject: item.subject, questionBn: item.questionBn, questionEn: item.questionEn,
      options: item.options.length === 4 ? item.options : emptyForm().options,
      correctOption: item.correctOption, explanationBn: item.explanationBn, explanationEn: item.explanationEn, sourceUrl: item.sourceUrl });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/questions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Question could not be saved");
      setEditing(false); setForm(emptyForm()); setMessage("প্রশ্ন সংরক্ষণ হয়েছে এবং অ্যাপ ভার্সন হালনাগাদ হয়েছে।");
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Question could not be saved"); }
    finally { setSaving(false); }
  }

  async function remove(item: QuestionItem) {
    if (!window.confirm("এই প্রশ্নটি মুছে ফেলবেন?")) return;
    const response = await fetch(`/api/admin/questions/${item.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Delete failed"); return; }
    setMessage("প্রশ্ন মুছে দেওয়া হয়েছে।"); await load();
  }

  function setOption(index: number, language: keyof QuestionOption, value: string) {
    setForm((current) => ({ ...current, options: current.options.map((option, position) => position === index ? { ...option, [language]: value } : option) }));
  }

  return <>
    <AdminPageHeader title="প্রশ্ন ব্যবস্থাপনা" description="চারটি অপশন ও সঠিক উত্তরের bilingual প্রশ্ন।" action={!editing && <button className="btn-primary" onClick={() => { setForm(emptyForm()); setEditing(true); }}><Plus size={17} />নতুন প্রশ্ন</button>} />
    {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {message && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}
    {editing ? <form onSubmit={save} className="glass rounded-2xl p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between"><h2 className="font-bold text-ink">{form.id ? "প্রশ্ন সম্পাদনা" : "নতুন প্রশ্ন"}</h2><button type="button" onClick={() => setEditing(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close editor"><X size={20} /></button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">বিষয় / Subject *</span><input required className="admin-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
        <label><span className="label">উৎস URL</span><input type="url" className="admin-input" value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} /></label>
        <label><span className="label">বাংলা প্রশ্ন *</span><textarea required rows={3} className="admin-input" value={form.questionBn} onChange={(e) => setForm({ ...form, questionBn: e.target.value })} /></label>
        <label><span className="label">English question *</span><textarea required rows={3} className="admin-input" value={form.questionEn} onChange={(e) => setForm({ ...form, questionEn: e.target.value })} /></label>
      </div>
      <div className="mt-6"><h3 className="text-sm font-bold text-ink">অপশন / Options</h3><div className="mt-3 grid gap-3 sm:grid-cols-2">{form.options.map((option, index) => <div key={index} className="rounded-xl border border-slate-200 p-3"><div className="mb-2 flex items-center gap-2"><input type="radio" name="correct" checked={form.correctOption === index} onChange={() => setForm({ ...form, correctOption: index })} className="accent-brand-600" /><span className="text-xs font-semibold text-slate-500">অপশন {index + 1} · সঠিক উত্তর</span></div><input required aria-label={`Option ${index + 1} Bangla`} className="admin-input" placeholder="বাংলা অপশন" value={option.bn} onChange={(e) => setOption(index, "bn", e.target.value)} /><input required aria-label={`Option ${index + 1} English`} className="admin-input mt-2" placeholder="English option" value={option.en} onChange={(e) => setOption(index, "en", e.target.value)} /></div>)}</div></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><label><span className="label">বাংলা ব্যাখ্যা</span><textarea rows={3} className="admin-input" value={form.explanationBn} onChange={(e) => setForm({ ...form, explanationBn: e.target.value })} /></label><label><span className="label">English explanation</span><textarea rows={3} className="admin-input" value={form.explanationEn} onChange={(e) => setForm({ ...form, explanationEn: e.target.value })} /></label></div>
      <div className="mt-6 flex gap-3"><button disabled={saving} className="btn-primary" type="submit"><Save size={16} />{saving ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}</button><button type="button" className="btn-secondary" onClick={() => setEditing(false)}>বাতিল</button></div>
    </form> : <section className="glass overflow-hidden rounded-2xl">
      {loading ? <p className="p-8 text-sm text-slate-500">প্রশ্ন লোড হচ্ছে…</p> : items.length === 0 ? <div className="p-10 text-center"><HelpCircle className="mx-auto text-slate-300" size={34} /><p className="mt-4 text-sm text-slate-500">এখনও কোনো প্রশ্ন নেই। নতুন প্রশ্ন যোগ করুন।</p></div> : <div className="divide-y divide-slate-100">{items.map((item) => <article key={item.id} className="flex flex-wrap items-start gap-4 p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50 text-teal-600"><HelpCircle size={19} /></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-teal-600">{item.subject}</p><h2 className="mt-2 font-bold leading-7 text-ink">{item.questionBn}</h2><p className="mt-1 text-xs leading-5 text-slate-400">{item.questionEn}</p></div><div className="flex gap-2"><button onClick={() => edit(item)} className="btn-secondary !px-3 !py-2"><Edit3 size={15} />সম্পাদনা</button><button onClick={() => void remove(item)} className="rounded-xl border border-red-100 p-2.5 text-red-500 hover:bg-red-50" aria-label="Delete"><Trash2 size={16} /></button></div></article>)}</div>}
    </section>}
  </>;
}
