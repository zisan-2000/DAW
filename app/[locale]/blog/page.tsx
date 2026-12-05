import { Calendar } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { formatBlogDate, getBlogListing } from "@/lib/blog";
import { AGENCY_CONFIG } from "@/lib/content";

export const metadata = {
  title: `Blog | ${AGENCY_CONFIG.shortName}`,
  description: "Digital insights and industry trends",
};

type BlogPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BlogPage({ params, searchParams }: BlogPageProps) {
  const [{ locale }, filters] = await Promise.all([params, searchParams]);
  const query = typeof filters.q === "string" ? filters.q.trim().slice(0, 120) : "";
  const category = typeof filters.category === "string" ? filters.category : "";
  const requestedPage = typeof filters.page === "string" ? Number(filters.page) : 1;
  const { posts, categories, page, pages } = await getBlogListing(
    query, category, Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
  );
  const pageHref = (nextPage: number) => ({
    pathname: "/blog" as const,
    query: { ...(query && { q: query }), ...(category && { category }), page: nextPage },
  });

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
          <form method="get" role="search" className="mb-8 flex flex-wrap items-end gap-3">
            <label className="grid flex-1 gap-2 text-sm font-medium">
              Search posts
              <input type="search" name="q" defaultValue={query} maxLength={120} className="min-h-11 rounded-xl border border-border bg-card px-3" />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Category
              <select name="category" defaultValue={category} className="min-h-11 rounded-xl border border-border bg-card px-3">
                <option value="">All categories</option>
                {category && !categories.some((item) => item.category === category) && <option value={category}>{category}</option>}
                {categories.map((item) => <option key={item.category}>{item.category}</option>)}
              </select>
            </label>
            <button className="min-h-11 rounded-xl bg-action px-5 text-sm font-semibold text-action-foreground">Apply</button>
            {(query || category) && <Link href="/blog" className="self-center px-2 text-sm underline">Clear filters</Link>}
          </form>
          {posts.length === 0 ? (
            <p className="text-muted-foreground">{query || category ? "No posts match your filters." : "There are no published posts yet."}</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link key={post.slug} href={`/blog/${encodeURIComponent(post.slug)}`} className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-accent/50">
                  {/^(https?:\/\/|\/(?!\/))/i.test(post.image) && (
                    <img
                      src={post.image}
                      alt=""
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    {post.category && <p className="mb-2 text-xs font-semibold text-accent-text">{post.category}</p>}
                    <h2 className="mb-3 font-semibold text-foreground">{post.title}</h2>
                    <p className="mb-4 flex-1 text-sm text-muted-foreground">{post.summary}</p>
                    <time dateTime={post.date} className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                      <Calendar size={14} aria-hidden /> {formatBlogDate(post.date, locale)}
                    </time>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Blog pages" className="mt-8 flex flex-wrap items-center gap-4 text-sm">
              {page > 1 && <Link href={pageHref(page - 1)} className="underline">Previous</Link>}
              <span>Page {page} of {pages}</span>
              {page < pages && <Link href={pageHref(page + 1)} className="underline">Next</Link>}
            </nav>
          )}
        </div>
      </section>
    </div>
  );
}
