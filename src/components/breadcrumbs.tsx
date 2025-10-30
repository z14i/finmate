import {Link} from "@/i18n/navigation";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator
} from "./ui/breadcrumb";
import { ChevronRight, ChevronLeft } from 'lucide-react';
import {Fragment} from "react";
import { useLocale, useTranslations} from "next-intl";


type BreadcrumbsProps = {
    breadcrumbs: {
        title: string;
        href?: string;
    }[];
};

function Breadcrumbs({breadcrumbs}: BreadcrumbsProps) {
    const t = useTranslations('common.breadcrumbs');
    const locale = useLocale();
    const isRTL = locale === 'ar';
    const translateWithFallback = (key: string): string => {
        return t.has?.(key) ? t(key) : key;
    };
   
    return (
        <Breadcrumb>
            <BreadcrumbList>
                {breadcrumbs.map((breadcrumb, index) => {
                    const translatedTitle = translateWithFallback(breadcrumb.title);
                    let breadcrumbItem = (
                        <BreadcrumbPage>{translatedTitle}</BreadcrumbPage>
                    );

                    if (breadcrumb.href) {
                        breadcrumbItem = (
                            <BreadcrumbLink asChild>
                                <Link
                                    href={breadcrumb.href}
                                    className="flex items-center gap-1"
                                >
                                    {translatedTitle}
                                </Link>
                            </BreadcrumbLink>
                        );
                    }

                    return (
                        <Fragment key={breadcrumb.title}>
                            <BreadcrumbItem>{breadcrumbItem}</BreadcrumbItem>
                            {index < breadcrumbs.length - 1 && (
                                <BreadcrumbSeparator>
                                    {isRTL ? <ChevronLeft/> : <ChevronRight/>}
                                </BreadcrumbSeparator>
                            )}
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    )
}

export default Breadcrumbs