"use client";

import { FormEvent, useEffect, useState } from "react";
import { Save, Settings2, ShieldCheck } from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import type { AppSettings } from "@/lib/types";

export function SettingsManager() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" }).then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Settings could not be loaded");
      setSettings(data.settings);
    }).catch((reason) => setError(reason instanceof Error ? reason.message : "Settings could not be loaded")).finally(() => setLoading(false));
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!settings) return;
    setSaving(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Settings could not be saved");
      setSettings(data.settings); setMessage("অ্যাপ নিয়ন্ত্রণ সেটিংস সংরক্ষণ হয়েছে।");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Settings could not be saved"); }
    finally { setSaving(false); }
  }

  return <>
    <AdminPageHeader title="অ্যাপ ও ওয়েবসাইট নিয়ন্ত্রণ" description="পাবলিক কনফিগারেশন, APK link এবং maintenance mode। admin secret এখানে দেওয়া হবে না।" />
    {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {message && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{message}</div>}
    {loading || !settings ? <p className="text-sm text-slate-500">সেটিংস লোড হচ্ছে…</p> : <form onSubmit={save} className="grid max-w-4xl gap-5">
      <section className="glass rounded-2xl p-6"><div className="flex items-center gap-3"><Settings2 className="text-brand-600" /><h2 className="font-bold text-ink">সাধারণ সেটিংস</h2></div><div className="mt-5 grid gap-4 sm:grid-cols-2"><label><span className="label">ওয়েবসাইটের নাম</span><input required className="admin-input" value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} /></label><label><span className="label">Content database version</span><input required type="number" min="1" className="admin-input" value={settings.databaseVersion} onChange={(e) => setSettings({ ...settings, databaseVersion: Number(e.target.value) })} /><span className="mt-1 block text-[11px] text-slate-400">অ্যাপ এই version দেখে নতুন content আছে কি না বুঝবে।</span></label></div><label className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 p-4"><input type="checkbox" className="mt-1 h-4 w-4 accent-brand-600" checked={settings.maintenanceMode} onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })} /><span><span className="block text-sm font-semibold text-slate-700">Maintenance mode চালু করুন</span><span className="mt-1 block text-xs text-slate-500">অ্যাপ সিঙ্কের সময় রক্ষণাবেক্ষণের বার্তা দেখাবে।</span></span></label></section>
      <section className="glass rounded-2xl p-6"><h2 className="font-bold text-ink">Android APK</h2><p className="mt-1 text-xs text-slate-500">HTTPS public APK URL দিন; এটি খালি থাকলে download button দেখানো হবে না।</p><label className="mt-5 block"><span className="label">APK download URL</span><input type="url" className="admin-input" value={settings.apkUrl} onChange={(e) => setSettings({ ...settings, apkUrl: e.target.value })} placeholder="https://example.com/app-debug.apk" /></label></section>
      <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-800"><ShieldCheck size={19} />Turso token ও session secret শুধু সার্ভারে থাকে।</div>
      <div><button disabled={saving} className="btn-primary" type="submit"><Save size={16} />{saving ? "সংরক্ষণ হচ্ছে…" : "সেটিংস সংরক্ষণ"}</button></div>
    </form>}
  </>;
}
