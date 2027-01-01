import { History } from "lucide-react";
import { AdminPageHeader } from "@/components/AdminPageHeader";
import { selectRows } from "@/lib/db";

export const dynamic = "force-dynamic";

type AuditRow = Record<string, unknown>;

export default async function AdminAuditPage() {
  const rows = await selectRows<AuditRow>(
    "SELECT admin_email, action, entity_type, entity_id, created_at FROM admin_audit_logs ORDER BY created_at DESC LIMIT 200"
  );
  return (
    <>
      <AdminPageHeader title="অডিট লগ" description="শেষ ২০০টি authenticated admin action। student content public নয়।" />
      <section className="glass overflow-hidden rounded-2xl">
        {rows.length === 0 ? (
          <div className="p-10 text-center"><History className="mx-auto text-slate-300" size={34} /><p className="mt-4 text-sm text-slate-500">এখনও কোনো admin action লগ হয়নি।</p></div>
        ) : (
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="px-5 py-4">সময় (UTC)</th><th className="px-4 py-4">Admin</th><th className="px-4 py-4">Action</th><th className="px-4 py-4">Entity</th><th className="px-5 py-4">ID</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map((row, index) => {
            const timestamp = Number(row.created_at);
            return <tr key={`${row.created_at}-${index}`}><td className="px-5 py-4 text-xs text-slate-500">{Number.isFinite(timestamp) ? new Date(timestamp).toISOString().replace("T", " ").replace(".000Z", " UTC") : "—"}</td><td className="px-4 py-4 text-slate-600">{String(row.admin_email)}</td><td className="px-4 py-4"><span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{String(row.action)}</span></td><td className="px-4 py-4 text-slate-600">{String(row.entity_type)}</td><td className="max-w-56 truncate px-5 py-4 font-mono text-xs text-slate-400">{String(row.entity_id)}</td></tr>;
          })}</tbody></table></div>
        )}
      </section>
    </>
  );
}
