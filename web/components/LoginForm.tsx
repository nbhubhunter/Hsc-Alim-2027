"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed");
      router.replace("/admin");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 grid gap-5">
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      <div>
        <label htmlFor="email" className="label">ইমেইল / Email</label>
        <div className="relative">
          <Mail size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" />
          <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field !pl-10" placeholder="admin@example.com" />
        </div>
      </div>
      <div>
        <label htmlFor="password" className="label">পাসওয়ার্ড / Password</label>
        <div className="relative">
          <LockKeyhole size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" />
          <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field !px-10" placeholder="••••••••••••" />
          <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-3 rounded-md p-1 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "পাসওয়ার্ড গোপন করুন" : "পাসওয়ার্ড দেখান"}>
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary mt-1 !py-3">
        {loading ? "লগইন হচ্ছে…" : "নিরাপদ লগইন"} {!loading && <ArrowRight size={17} />}
      </button>
    </form>
  );
}
