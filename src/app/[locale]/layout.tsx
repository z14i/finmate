import type {Metadata} from "next";
import {hasLocale, NextIntlClientProvider} from "next-intl";
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {alexandriaFont, giestFont} from "@/lib/fonts";
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import AuthInitializer from "@/components/auth/auth-initializer";
import StoreProvider from "@/providers/StoreProvider";
import { Toaster } from "sonner";
import "../globals.css";

export const metadata: Metadata = {
    title: "FinMate Pro",
    description: "FinMate Pro is a comprehensive financial modeling platform that helps you plan, analyze, and forecast your business's financial performance.",
};

// Force dynamic rendering to ensure cookies are properly handled
export const dynamic = 'force-dynamic';

export default async function LocaleLayout({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const {locale} = await params;
    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }

    return (
        <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
             <body
                className={`${locale =='ar'?alexandriaFont.className:giestFont.className} antialiased`}
            >
                 <NextIntlClientProvider>
                    <StoreProvider>
                        <NuqsAdapter>
                            <AuthInitializer />
                            {children}
                            <Toaster position="top-center" richColors />
                        </NuqsAdapter>
                    </StoreProvider>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
