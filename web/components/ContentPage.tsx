import { PageHero } from "./PageHero";
import { ContentList } from "./ContentList";
import { publicItems } from "@/lib/public-content";

export async function ContentPage({ type, eyebrow, title, description }: {
  type: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  const items = await publicItems(type);
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} description={description} />
      <section className="mx-auto max-w-5xl px-5 lg:px-8">
        <ContentList items={items} emptyMessage="এই বিভাগে এখনও কোনো অফিসিয়াল তথ্য প্রকাশিত হয়নি। নতুন তথ্য পাওয়া গেলে এখানে দেখা যাবে।" />
      </section>
    </>
  );
}
