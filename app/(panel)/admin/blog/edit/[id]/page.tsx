import { notFound } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "@/lib/admin-intl/server";
import { prisma } from "@/lib/prisma";
import BlogForm from "@/components/admin/blog/BlogForm";

interface EditBlogPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditBlogPage({ params }: EditBlogPageProps) {
  const t = await getTranslations("admin.blogEdit");
  const { id } = await params;
  const blogId = Number(id);
  if (!/^[1-9]\d*$/.test(id) || blogId > 2_147_483_647) notFound();
  const blog = (await prisma.blog.findUnique({
    where: { id: blogId },
  }));

  if (!blog) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-background to-surface-muted p-4 sm:p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-linear-to-r from-surface-ink to-[var(--chart-6)] rounded-2xl shadow-lg p-6 border border-brand-off-white/10">
          <div className="flex items-center space-x-4">
            <div className="bg-linear-to-br from-brand-off-white/20 to-brand-off-white/15 p-3 rounded-xl border border-brand-off-white/30">
              <svg
                className="w-6 h-6 text-brand-off-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-brand-off-white">
                {t("title")}
              </h1>
              <p className="text-brand-off-white/70 text-sm mt-1">
                {t("subtitle")}
              </p>
            </div>
          </div>

          {/* Breadcrumb */}
          <nav className="flex space-x-2 text-sm text-brand-off-white/70 mt-4">
            <Link
              href="/admin"
              className="hover:text-brand-off-white transition-colors duration-300"
            >
              {t("dashboard")}
            </Link>
            <span>/</span>
            <Link
              href="/admin/blog"
              className="hover:text-brand-off-white transition-colors duration-300"
            >
              {t("blogs")}
            </Link>
            <span>/</span>
            <span className="text-brand-off-white font-medium">Edit</span>
          </nav>
        </div>

        {/* Blog Form */}
        <div className="bg-card/90 backdrop-blur-sm border border-border rounded-2xl shadow-lg p-6">
          <BlogForm key={blog.id} blog={blog} />
        </div>
      </div>
    </div>
  );
}
