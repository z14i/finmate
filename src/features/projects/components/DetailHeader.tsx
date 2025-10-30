import Breadcrumbs from "@/components/breadcrumbs";
import {projectsPath} from "@/paths";
import {ProjectType} from "@/features/projects/types";
import {Badge} from "@/components/ui/badge";
import DashboardHeader from "@/components/dashboard-header";
import {DetailHeaderSkeleton} from "@/features/projects/components/DetailHeaderSkeleton";
import AddTemplateToProjectModal from "@/features/projects/components/add-template-to-project-modal";
import {useTranslations} from "next-intl";

export const DetailHeader = ({project, isLoading}: { project: ProjectType | undefined, isLoading: boolean }) => {

const t = useTranslations('client.projects.card');

    return (
    <>
        <DashboardHeader
            breadcrumb={
                <Breadcrumbs breadcrumbs={[
                    {title: "projects", href: projectsPath()},
                    {title: "projectDetails", href: '#'}
                ]}/>
            }

        />
        {
            isLoading ? (
                <DetailHeaderSkeleton/>
            ) : (
                <div className="px-6 mt-4 flex items-center gap-2 justify-between w-full">
                    <div className="flex flex-wrap items-center gap-2 justify-between w-full">
                        <div className="flex items-start gap-2">
                            <div
                                className="size-[60px] flex-shrink-0 rounded-full flex items-center justify-center bg-brand-secondary-lighter border border-brand-secondary-light"
                            >
                                <svg width="28" height="28" viewBox="0 0 28 28" fill="none"
                                     xmlns="http://www.w3.org/2000/svg">
                                    <path opacity="0.4"
                                          d="M0 5.25V10.5H28V8.75C28 6.81953 26.4305 5.25 24.5 5.25H15.75C15.1977 5.25 14.6781 4.99297 14.35 4.55L13.3 3.15C12.6383 2.26953 11.5992 1.75 10.5 1.75H3.5C1.56953 1.75 0 3.31953 0 5.25Z"
                                          fill={project?.color}/>
                                    <path
                                        d="M0 10.5V22.75C0 24.6805 1.56953 26.25 3.5 26.25H24.5C26.4305 26.25 28 24.6805 28 22.75V10.5H0Z"
                                        fill={project?.color}/>
                                </svg>
                            </div>
                            <div className="max-w-4xl">
                                <h1 className="text-xl font-bold text-primary">{project?.name}</h1>
                                <div className="space-x-2 rtl:space-x-reverse">
                                    {project?.labels.map((label, index) => (
                                        <Badge key={index} variant="outline" className="text-xs font-normal">
                                            {t(label)}
                                        </Badge>
                                    ))}
                                </div>

                                <p className="text-brand-primary-text text-sm font-normal mt-2 max-w-xl line-clamp-1">{project?.description}</p>
                            </div>
                        </div>
                        <AddTemplateToProjectModal/>
                    </div>
                </div>
            )
        }
    </>)
}