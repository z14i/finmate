import {ProjectForm} from "@/features/projects/components/ProjectForm";
import {useTranslations} from "next-intl";
import DashboardHeader from "@/components/dashboard-header";
import Breadcrumbs from "@/components/breadcrumbs";
import {createProjectPath, projectsPath} from "@/paths";

export default function Page() {
    const t = useTranslations("client.projects")
    return (
        <>
            <DashboardHeader
                namespace="client.projects"
                breadcrumb={
                    <Breadcrumbs breadcrumbs={[
                        {title: "projects", href: projectsPath()},
                        {title: "New Project", href: createProjectPath()}
                    ]}/>
                }
            />

            <div className="max-w-xl w-full mx-auto mt-6">
                <h1 className="text-xl font-semibold text-primary mb-9">{t("formTitle.createNew")}</h1>
                <ProjectForm/>
            </div>
        </>
    )
}