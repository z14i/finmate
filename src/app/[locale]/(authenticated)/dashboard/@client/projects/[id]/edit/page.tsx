"use client"

import {ProjectForm} from "@/features/projects/components/ProjectForm"
import {useTranslations} from "next-intl"
import DashboardHeader from "@/components/dashboard-header"
import Breadcrumbs from "@/components/breadcrumbs"
import {projectsPath} from "@/paths"
import {useFetchProjectQuery} from "@/store/services/projectApi"
import {useParams} from "next/navigation";


export default function Page() {

    const params = useParams()
    const t = useTranslations("client.projects")

    const {data: project} = useFetchProjectQuery(params.id as string)

    return (
        <>
            <DashboardHeader
                namespace="client.projects"
                breadcrumb={
                    <Breadcrumbs
                        breadcrumbs={[
                            {title: "projects", href: projectsPath()},
                            {title: "Update Project", href: "#"},
                        ]}
                    />
                }
            />

            <div className="max-w-xl w-full mx-auto mt-6">
                <h1 className="text-xl font-semibold text-primary mb-9">{t("formTitle.updateProject")}</h1>
                <ProjectForm mode={"update"} project={project}/>
            </div>
        </>
    )
}
