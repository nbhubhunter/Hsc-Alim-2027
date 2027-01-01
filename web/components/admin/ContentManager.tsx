"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Edit3, FilePlus2, FileText, Save, ShieldAlert, ShieldCheck, Trash2, X } from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import type { ContentItem } from "@/lib/types";

const emptyForm = () => ({
  id: "", type: "notice", category: "General", titleBn: "", titleEn: "", summaryBn: "", summaryEn: "",
  bodyBn: "", bodyEn: "", date: "", sourceUrl: "", verified: false
});

type FormState = ReturnType<typeof emptyForm>;

export function ContentManager() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/content", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Content could not be loaded");
      setItems(data.items);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Content could not be loaded");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function edit(item: ContentItem) {
    setForm({
      id: item.id, type: item.type, category: item.category, titleBn: item.titleBn, titleEn: item.titleEn,
      summaryBn: item.summaryBn, summaryEn: item.summaryEn, bodyBn: item.bodyBn, bodyEn: item.bodyEn,
      date: item.date, sourceUrl: item.sourceUrl, verified: item.verified
    });
    setEditing(true);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Content could not be saved");
      setEditing(false);
      setForm(emptyForm());
      setMessage("কন্টেন্ট সংরক্ষণ ও অ্যাপ ডেটাবেজ ভার্সন হালনাগাদ হয়েছে।");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Content could not be saved");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: ContentItem) {
    if (!window.confirm(`“${item.titleBn}” মুছে ফেলবেন?`)) return;
    const response = await fetch(`/api/admin/content/${item.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Delete failed"); return; }
    setMessage("কন্টেন্ট মুছে দেওয়া হয়েছে।");
    await load();
  }

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <>
      <AdminPageHeader title="কন্টেন্ট ব্যবস্থাপনা" description="নোটিস, সিলেবাস, রুটিন ও উৎসের বাংলা–ইংরেজি তথ্য।" action={!editing && <button className="btn-primary" onClick={() => { setForm(emptyForm()); setEditing(true); }}><FilePlus2 size={17} />নতুন কন্টেন্ট</button>} />
      {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {message && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}
      {editing ? (
        <form onSubmit={save} className="glass rounded-2xl p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between"><div><h2 className="font-bold text-ink">{form.id ? "কন্টেন্ট সম্পাদনা" : "নতুন কন্টেন্ট"}</h2><p className="mt-1 text-xs text-slate-400">যাচাই না হওয়া তথ্য স্পষ্টভাবে চিহ্নিত করুন।</p></div><button type="button" onClick={() => setEditing(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100" aria-label="Close editor"><X size={20} /></button></div>
          <input type="hidden" value={form.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label">ধরন / Type</span><select className="admin-input" value={form.type} onChange={(e) => set("type", e.target.value)}><option value="notice">নোটিস</option><option value="syllabus">সিলেবাস</option><option value="routine">রুটিন</option><option value="service">সেবা</option><option value="source">উৎস</option></select></label>
            <label><span className="label">বিভাগ / Category</span><input className="admin-input" value={form.category} onChange={(e) => set("category", e.target.value)} /></label>
            <label><span className="label">বাংলা শিরোনাম *</span><input required className="admin-input" value={form.titleBn} onChange={(e) => set("titleBn", e.target.value)} /></label>
            <label><span className="label">English title *</span><input required className="admin-input" value={form.titleEn} onChange={(e) => set("titleEn", e.target.value)} /></label>
            <label><span className="label">বাংলা সারাংশ</span><textarea rows={3} className="admin-input" value={form.summaryBn} onChange={(e) => set("summaryBn", e.target.value)} /></label>
            <label><span className="label">English summary</span><textarea rows={3} className="admin-input" value={form.summaryEn} onChange={(e) => set("summaryEn", e.target.value)} /></label>
            <label><span className="label">বাংলা বিস্তারিত</span><textarea rows={4} className="admin-input" value={form.bodyBn} onChange={(e) => set("bodyBn", e.target.value)} /></label>
            <label><span className="label">English details</span><textarea rows={4} className="admin-input" value={form.bodyEn} onChange={(e) => set("bodyEn", e.target.value)} /></label>
            <label><span className="label">প্রকাশের তারিখ / Date</span><input className="admin-input" value={form.date} onChange={(e) => set("date", e.target.value)} placeholder="2027-01-01" /></label>
            <label><span className="label">অফিসিয়াল উৎস URL</span><input type="url" className="admin-input" value={form.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} placeholder="https://..." /></label>
          </div>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><input type="checkbox" className="mt-1 h-4 w-4 accent-brand-600" checked={form.verified} onChange={(e) => set("verified", e.target.checked)} /><span><span className="block text-sm font-semibold text-slate-700">অফিসিয়াল উৎস যাচাই করা হয়েছে</span><span className="mt-1 block text-xs leading-5 text-slate-500">শুধু নির্ভরযোগ্য উৎস দেখে এই অপশন চালু করুন।</span></span></label>
          <div className="mt-6 flex gap-3"><button disabled={saving} className="btn-primary" type="submit"><Save size={16} />{saving ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}</button><button type="button" className="btn-secondary" onClick={() => setEditing(false)}>বাতিল</button></div>
        </form>
      ) : (
        <section className="glass overflow-hidden rounded-2xl">
          {loading ? <p className="p-8 text-sm text-slate-500">কন্টেন্ট লোড হচ্ছে…</p> : items.length === 0 ? <div className="p-10 text-center"><FileText className="mx-auto text-slate-300" size={34} /><p className="mt-4 text-sm text-slate-500">এখনও কোনো কন্টেন্ট নেই। “নতুন কন্টেন্ট” থেকে আসল তথ্য যোগ করুন।</p></div> : <div className="divide-y divide-slate-100">{items.map((item) => <article key={item.id} className="flex flex-wrap items-start gap-4 p-5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><FileText size={19} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">{item.type}</span>{item.verified ? <ShieldCheck size={16} className="text-emerald-600" /> : <ShieldAlert size={16} className="text-amber-500" />}</div><h2 className="mt-2 font-bold text-ink">{item.titleBn}</h2><p className="mt-1 text-xs text-slate-400">{item.titleEn}</p></div><div className="flex gap-2"><button onClick={() => edit(item)} className="btn-secondary !px-3 !py-2" aria-label="Edit"><Edit3 size={15} />সম্পাদনা</button><button onClick={() => void remove(item)} className="rounded-xl border border-red-100 p-2.5 text-red-500 hover:bg-red-50" aria-label="Delete"><Trash2 size={16} /></button></div></article>)}</div>}
        </section>
      )}
    </>
  );
}
