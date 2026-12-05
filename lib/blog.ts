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
};

export async function getBlogPreviews(limit?: number): Promise<BlogPreview[]> {
  const posts = await prisma.blog.findMany({
    orderBy: [{ date: "desc" }, { id: "desc" }],
    take: limit,
    select: { slug: true, title: true, category: true, summary: true, author: true, date: true },
  });

  return posts.map((post) => ({
    ...post,
    summary: processBlogSummary(post.summary),
    date: post.date.toISOString(),
  }));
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
