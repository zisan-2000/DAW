import { Calendar } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatBlogDate, getBlogPreviews } from "@/lib/blog";
import { AGENCY_CONFIG } from "@/lib/content";

export const metadata = {
  title: `Blog | ${AGENCY_CONFIG.shortName}`,
  description: "Digital insights and industry trends",
};

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const [{ locale }, posts] = await Promise.all([params, getBlogPreviews()]);

  return (
    <div className="w-full">
      <section className="py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="mb-4 text-4xl font-bold text-foreground md:text-5xl">Our Blog</h1>
          <p className="text-lg text-muted-foreground">Digital insights and industry trends</p>
        </div>
      </section>
      <section className="border-t border-border py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          {posts.length === 0 ? (
            <p className="text-muted-foreground">There are no published posts yet.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link key={post.slug} href={`/blog/${encodeURIComponent(post.slug)}`} className="flex h-full flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:border-accent/50">
                  {post.category && <p className="mb-2 text-xs font-semibold text-accent-text">{post.category}</p>}
                  <h2 className="mb-3 font-semibold text-foreground">{post.title}</h2>
                  <p className="mb-4 flex-1 text-sm text-muted-foreground">{post.summary}</p>
                  <time dateTime={post.date} className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                    <Calendar size={14} aria-hidden /> {formatBlogDate(post.date, locale)}
                  </time>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
