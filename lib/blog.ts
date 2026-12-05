import { cache } from "react";
import { processBlogSummary } from "@/components/admin/blog/summaryUtils";
import { prisma } from "@/lib/prisma";

export type BlogPreview = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  author: string;
  date: string;
  image: string;
};

const previewFields = { slug: true, title: true, category: true, summary: true, author: true, date: true, image: true } as const;

function serializePreviews(posts: Array<Omit<BlogPreview, "date"> & { date: Date }>): BlogPreview[] {
  return posts.map((post) => ({
    ...post,
    summary: processBlogSummary(post.summary),
    date: post.date.toISOString(),
  }));
}

export async function getBlogPreviews(limit?: number): Promise<BlogPreview[]> {
  return serializePreviews(await prisma.blog.findMany({
    orderBy: [{ date: "desc" }, { id: "desc" }],
    take: limit,
    select: previewFields,
  }));
}

export async function getBlogListing(query: string, category: string, requestedPage: number) {
  const pageSize = 9;
  const where = {
    category: category || undefined,
    OR: query ? [
      { title: { contains: query, mode: "insensitive" as const } },
      { summary: { contains: query, mode: "insensitive" as const } },
    ] : undefined,
  };
  return prisma.$transaction(async (db) => {
    const total = await db.blog.count({ where });
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(requestedPage, pages);
    const posts = await db.blog.findMany({
      where,
      orderBy: [{ date: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: previewFields,
    });
    const categories = await db.blog.findMany({
      distinct: ["category"],
      where: { category: { not: "" } },
      orderBy: { category: "asc" },
      select: { category: true },
    });
    return { posts: serializePreviews(posts), page, pages, categories };
  }, { isolationLevel: "RepeatableRead" });
}

export const getBlogPost = cache((slug: string) =>
  prisma.blog.findUnique({ where: { slug } }),
);

export function formatBlogDate(date: string | Date, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}
