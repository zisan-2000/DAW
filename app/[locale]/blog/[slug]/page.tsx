import { Calendar } from "lucide-react";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { processBlogSummary } from "@/components/admin/blog/summaryUtils";
import { formatBlogDate, getBlogPost, getBlogPreviews } from "@/lib/blog";
import { AGENCY_CONFIG } from "@/lib/content";
import { sanitizeRichHtml } from "@/lib/security/sanitize-html";

type BlogPostProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: BlogPostProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  return {
    title: `${post.title} | ${AGENCY_CONFIG.shortName}`,
    description: processBlogSummary(post.summary),
  };
}

export default async function BlogPostPage({ params }: BlogPostProps) {
  const { locale, slug } = await params;
  const [post, latest] = await Promise.all([getBlogPost(slug), getBlogPreviews(4)]);
  if (!post) notFound();

  const summary = processBlogSummary(post.summary);
  const content = sanitizeRichHtml(post.content);
  const related = latest.filter((entry) => entry.slug !== slug).slice(0, 3);
  const cover = /^(https?:\/\/|\/(?!\/))/i.test(post.image) ? post.image : null;

  return (
    <article>
      <header className="border-b border-border py-16 md:py-20">
        <div className="mx-auto max-w-2xl px-4 md:px-6">
          <Link href="/blog" className="text-sm font-medium text-accent-text hover:underline">Back to blog</Link>
          {post.category && <p className="mt-4 text-sm font-semibold text-accent-text">{post.category}</p>}
          <h1 className="my-4 text-4xl font-bold text-foreground md:text-5xl">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <time className="flex items-center gap-2" dateTime={post.date.toISOString()}>
              <Calendar size={16} aria-hidden /> {formatBlogDate(post.date, locale)}
            </time>
            <span>{post.author}</span>
          </div>
        </div>
      </header>
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-2xl px-4 md:px-6">
          {cover && <img src={cover} alt="" className="mb-8 max-h-96 w-full rounded-xl object-cover" />}
          {summary && <p className="mb-6 leading-relaxed text-muted-foreground">{summary}</p>}
          {content && (
            <div
              className="space-y-4 leading-relaxed text-foreground [&_a]:underline [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:text-xl [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          )}
        </div>
      </section>
      {related.length > 0 && (
        <section className="border-t border-border bg-card/50 py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="mb-6 text-2xl font-bold text-foreground">Related Articles</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((entry) => (
                <Link key={entry.slug} href={`/blog/${encodeURIComponent(entry.slug)}`} className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-accent/50">
                  {/^(https?:\/\/|\/(?!\/))/i.test(entry.image) && (
                    <img src={entry.image} alt="" loading="lazy" className="aspect-video w-full object-cover" />
                  )}
                  <div className="flex flex-1 flex-col gap-2 p-5">
                    <h3 className="flex-1 font-semibold text-foreground">{entry.title}</h3>
                    <time dateTime={entry.date} className="text-sm text-muted-foreground">{formatBlogDate(entry.date, locale)}</time>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
