import { CalendarDays, ExternalLink, ShieldCheck, ShieldAlert } from "lucide-react";
import type { ContentItem } from "@/lib/types";

export function ContentList({ items, language = "bn", emptyMessage = "এখনও কোনো তথ্য প্রকাশিত হয়নি।" }: {
  items: ContentItem[];
  language?: "bn" | "en";
  emptyMessage?: string;
}) {
  if (!items.length) {
    return <div className="glass rounded-3xl p-8 text-center text-sm text-slate-500">{emptyMessage}</div>;
  }
  return (
    <div className="grid gap-5">
      {items.map((item) => {
        const sourceUrl = item.sourceUrl.startsWith("https://") ? item.sourceUrl : "";
        const primaryTitle = language === "bn" ? item.titleBn : item.titleEn;
        const secondaryTitle = language === "bn" ? item.titleEn : item.titleBn;
        const primarySummary = language === "bn" ? item.summaryBn || item.bodyBn : item.summaryEn || item.bodyEn;
        const secondarySummary = language === "bn" ? item.summaryEn || item.bodyEn : item.summaryBn || item.bodyBn;
        return (
          <article key={item.id} className="glass rounded-3xl p-6 transition hover:-translate-y-0.5 hover:shadow-soft sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">{item.category}</span>
              {item.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700"><ShieldCheck size={13} /> উৎস যাচাইকৃত</span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700"><ShieldAlert size={13} /> যাচাই অপেক্ষমাণ</span>
              )}
            </div>
            <h2 lang={language === "bn" ? "bn" : "en"} className="mt-4 text-xl font-bold leading-8 text-ink">{primaryTitle}</h2>
            <p lang={language === "bn" ? "en" : "bn"} className="mt-1 text-sm font-medium leading-6 text-brand-600">{secondaryTitle}</p>
            <p lang={language} className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{primarySummary}</p>
            {secondarySummary && <p lang={language === "bn" ? "en" : "bn"} className="mt-2 whitespace-pre-line text-sm leading-7 text-slate-500">{secondarySummary}</p>}
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              {item.date && <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} />{item.date}</span>}
              {sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700">অফিসিয়াল উৎস <ExternalLink size={13} /></a>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
