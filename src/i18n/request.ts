import {getRequestConfig} from 'next-intl/server';
import {hasLocale} from 'next-intl';
import {routing} from './routing';
import { loadI18nTranslations } from 'next-intl-split/load';

export default getRequestConfig(async ({requestLocale}) => {
    // Typically corresponds to the `[locale]` segment
    const requested = await requestLocale;
    const locale = hasLocale(routing.locales, requested)
        ? requested
        : routing.defaultLocale;

    let messages 
    if (process.env.NODE_ENV === 'development') {
    messages = loadI18nTranslations('./src/messages', locale, true);
   } else {
    messages = (await import(`../messages/${locale}.json`)).default;
   }

    return {
        locale,
        messages
    };
});