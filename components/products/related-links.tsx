'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { ArrowUpRight } from 'lucide-react'

export type RelatedLink = {
  label: string
  description?: string
  href: string
}

export function RelatedLinks({
  title,
  links,
}: {
  title?: string
  links: RelatedLink[]
}) {
  const t = useTranslations('products.ui')
  const resolvedTitle = title ?? t('related')

  if (!links.length) return null

  return (
    <section className="border-t border-border/70 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {resolvedTitle}
        </h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-accent/40"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-display font-semibold text-foreground transition-colors group-hover:text-accent-text">
                    {link.label}
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-text" />
                </span>
                {link.description ? (
                  <span className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                    {link.description}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
