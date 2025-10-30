import {Separator} from "@/components/ui/separator";
import {Card, CardContent} from "@/components/ui/card";
import {Skeleton} from "@/components/ui/skeleton";
import { Header } from "@/features/home/components/Header";
import {useTranslations} from "next-intl";

export default function Page() {
    const t = useTranslations('client.dashboard');

    return (
        <>
            <Header />
            <div className="px-6 space-y-10 my-10">
                <div>
                    <h1 className="text-xl font-medium">{t('jumpBackIn.title')}</h1>
                    <p className="text-sm font-normal text-brand-tertiary-base">
                        {t('jumpBackIn.description')}
                    </p>
                    <Separator className="mt-4 mb-8" />

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <Card key={index} className="animate-pulse">
                                <CardContent className="p-0">
                                    <Skeleton className="w-full h-48 rounded-t-lg" />
                                    <div className="p-4">
                                        <Skeleton className="h-5 w-3/4 mb-3" />
                                        <div className="flex items-center justify-between">
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-4 w-16" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                <div>
                    <h1 className="text-xl font-medium">{t('templateRecommendations.title')}</h1>
                    <p className="text-sm font-normal text-brand-tertiary-base">
                        {t('templateRecommendations.description')}
                    </p>
                    <Separator className="mt-4 mb-8" />

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <Card key={index} className="animate-pulse">
                                <CardContent className="p-0">
                                    <Skeleton className="w-full h-48 rounded-t-lg" />
                                    <div className="p-4">
                                        <Skeleton className="h-5 w-3/4 mb-3" />
                                        <div className="flex items-center justify-between">
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-4 w-16" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
