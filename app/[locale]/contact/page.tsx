'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Mail, Phone, MapPin } from 'lucide-react'
import { AGENCY_CONFIG } from '@/lib/content'

export default function ContactPage() {
  const t = useTranslations('contactPage')
  const locale = useLocale()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return

    const isConsultation = new URLSearchParams(window.location.search).get('type') === 'consultation'
    setStatus('sending')
    setError('')
    try {
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, kind: 'contact', locale, type: isConsultation ? 'Consultation' : undefined }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => null)
        setError(data?.error || t('form.errorMessage'))
        setStatus('failed')
        return
      }
      setFormData({ name: '', email: '', phone: '', company: '', message: '' })
      setStatus('sent')
    } catch {
      setError(t('form.errorMessage'))
      setStatus('failed')
    }
  }

  return (
    <div className="w-full">
      {/* Hero */}
      <section className="py-20 md:py-32 bg-gradient-to-b from-accent/10 to-background">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{t('heroTitle')}</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            {t('heroSubtitle')}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-20 md:py-32 border-t border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-8">{t('infoHeading')}</h2>
              <div className="space-y-6">
                {AGENCY_CONFIG.email !== '[contact@agency.com]' && (
                  <a href={`mailto:${AGENCY_CONFIG.email}`} className="flex gap-4 hover:text-accent-text transition-colors">
                    <Mail className="text-accent-text flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-foreground">{t('emailLabel')}</p>
                      <p className="text-muted-foreground">{AGENCY_CONFIG.email}</p>
                    </div>
                  </a>
                )}
                {AGENCY_CONFIG.phone !== '[+1 (XXX) XXX-XXXX]' && (
                  <a href={`tel:${AGENCY_CONFIG.phone}`} className="flex gap-4 hover:text-accent-text transition-colors">
                    <Phone className="text-accent-text flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-foreground">{t('phoneLabel')}</p>
                      <p className="text-muted-foreground">{AGENCY_CONFIG.phone}</p>
                    </div>
                  </a>
                )}
                {AGENCY_CONFIG.address !== '[Your Office Address, City, Country]' && (
                  <div className="flex gap-4">
                    <MapPin className="text-accent-text flex-shrink-0 mt-1" />
                    <div>
                      <p className="font-semibold text-foreground">{t('addressLabel')}</p>
                      <p className="text-muted-foreground">{AGENCY_CONFIG.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-foreground mb-8">{t('formHeading')}</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t('form.nameLabel')}</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-input bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                    placeholder={t('form.namePlaceholder')}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t('form.emailLabel')}</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-2 rounded-lg border border-input bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                      placeholder={t('form.emailPlaceholder')}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t('form.phoneLabel')}</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-4 py-2 rounded-lg border border-input bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                      placeholder={t('form.phonePlaceholder')}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t('form.companyLabel')}</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-input bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                    placeholder={t('form.companyPlaceholder')}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t('form.messageLabel')}</label>
                  <textarea
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    rows={5}
                    className="w-full px-4 py-2 rounded-lg border border-input bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-accent"
                    placeholder={t('form.messagePlaceholder')}
                  />
                </div>

                <Button type="submit" disabled={status === "sending"} className="w-full bg-action hover:bg-action-hover text-action-foreground">
                  {t('form.submit')}
                </Button>
                {status === "sent" && <p role="status">{t("form.successMessage")}</p>}
                {status === "failed" && <p role="alert" className="text-destructive">{error}</p>}
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
