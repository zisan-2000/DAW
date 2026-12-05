import { MetadataRoute } from 'next'
import { SERVICES, INDUSTRIES, CASE_STUDIES } from '@/lib/content'
import { PRODUCT_IDS } from '@/lib/products/types'
import { AUDIENCE_ORDER } from '@/lib/products/audiences'
import { SERVICE_SLUGS } from '@/lib/services/types'
import { routing } from '@/i18n/routing'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'

function localizedPath(path: string, locale: string) {
  if (locale === routing.defaultLocale) {
    return `${BASE_URL}${path}`
  }
  return `${BASE_URL}/${locale}${path}`
}

function alternates(path: string) {
  return Object.fromEntries(
    routing.locales.map((locale) => [locale, localizedPath(path, locale)]),
  )
}

function entriesForPath(
  path: string,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
  priority: number,
): MetadataRoute.Sitemap {
  return routing.locales.map((locale) => ({
    url: localizedPath(path, locale),
    lastModified: new Date(),
    changeFrequency,
    priority,
    alternates: {
      languages: alternates(path),
    },
  }))
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    ...entriesForPath('', 'weekly', 1),
    ...entriesForPath('/about', 'monthly', 0.8),
    ...entriesForPath('/services', 'monthly', 0.9),
    ...entriesForPath('/industries', 'monthly', 0.9),
    ...entriesForPath('/case-studies', 'weekly', 0.9),
    ...entriesForPath('/blog', 'weekly', 0.8),
    ...entriesForPath('/contact', 'monthly', 0.7),
  ]

  const servicePages = [
    ...SERVICES.flatMap((service) =>
      entriesForPath(`/services/${service.slug}`, 'monthly', 0.8),
    ),
    ...SERVICE_SLUGS.flatMap((slug) =>
      entriesForPath(`/services/${slug}`, 'monthly', 0.85),
    ),
    ...entriesForPath('/services/fix-my-search-results', 'monthly', 0.85),
  ]

  const industryPages = INDUSTRIES.flatMap((industry) =>
    entriesForPath(`/industries/${industry.slug}`, 'monthly', 0.8),
  )

  const caseStudyPages = CASE_STUDIES.flatMap((cs) =>
    entriesForPath(`/case-studies/${cs.slug}`, 'monthly', 0.8),
  )

  const posts = await prisma.blog.findMany({ select: { slug: true, updatedAt: true } })
  const blogPages = posts.flatMap((post) =>
    entriesForPath(`/blog/${encodeURIComponent(post.slug)}`, 'weekly', 0.7)
      .map((entry) => ({ ...entry, lastModified: post.updatedAt })),
  )

  const productHubPages = PRODUCT_IDS.flatMap((product) =>
    entriesForPath(`/products/${product}`, 'monthly', 0.85),
  )

  const productAudiencePages = PRODUCT_IDS.flatMap((product) =>
    AUDIENCE_ORDER.flatMap((audience) =>
      entriesForPath(`/products/${product}/${audience}`, 'monthly', 0.8),
    ),
  )

  const productCaseArchives = PRODUCT_IDS.flatMap((product) =>
    entriesForPath(`/products/${product}/case-studies`, 'weekly', 0.75),
  )

  return [
    ...staticPages,
    ...servicePages,
    ...industryPages,
    ...caseStudyPages,
    ...blogPages,
    ...productHubPages,
    ...productAudiencePages,
    ...productCaseArchives,
  ]
}
