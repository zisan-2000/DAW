import {getRequestConfig} from 'next-intl/server';
import {hasLocale} from 'next-intl';
import {routing} from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const messages = (await import(`../messages/${locale}.json`)).default;

  if (!messages.consultationOnboarding) {
    const { default: fallback } = await import("../messages/en.json");
    return { locale, messages: { ...messages, consultationOnboarding: fallback.consultationOnboarding } };
  }

  return { locale, messages };
});
