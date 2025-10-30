"use client";

import {SidebarTrigger} from "@/components/ui/sidebar";
import {Separator} from "@/components/ui/separator";
import Breadcrumbs from "@/components/breadcrumbs";
import {homePath} from "@/paths";
import CreateButton from "@/features/projects/components/CreateButton";
import StatsCard from "@/features/home/components/StatsCard";
import Project from "@/components/icons/Project";
import Report from "@/components/icons/Report";
import {useTranslations} from "next-intl";
import {useAuth} from "@/features/auth/hooks/use-auth";

export const Header = () => {
    const t = useTranslations('client.dashboard');

    const {user}= useAuth();

    return (
        <>
            <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 border-b">
                <div className="flex items-center gap-2 px-4">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 h-6" />
                    <Breadcrumbs breadcrumbs={[
                        { title: t('breadcrumbs.home'), href: homePath() }
                    ]} />
                </div>
            </header>
            <div className="px-6 mt-4 flex flex-wrap items-center gap-2 justify-between ">
                <div className="space-y-1 mb-4">
                    <h1 className="text-2xl font-normal text-primary">
                        {t('welcomeBack', { name: user?.lastName??'John Doe' })}
                    </h1>
                    <p className="text-brand-primary-text text-sm font-normal">
                        {t('subtitle')}
                    </p>
                    <div className="!mt-4">
                        <CreateButton />
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 w-full md:w-auto">
                    <StatsCard
                        icon={<Project className="size-6 text-selected" />}
                        value={"10"}
                        title={t('createdProjects')}
                        description={t('projects')}
                    />
                    <StatsCard
                        icon={<Report className="size-6 text-selected" />}
                        value={"3"}
                        title={t('generatedReports')}
                        description={t('reports')}
                    />
                </div>
            </div>
        </>
    );
};
