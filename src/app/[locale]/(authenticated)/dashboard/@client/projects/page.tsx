import DashboardHeader from "@/components/dashboard-header";
import Breadcrumbs from "@/components/breadcrumbs";
import {projectsPath} from "@/paths";
import Project from "@/components/icons/Project";
import CreateButton from "@/features/projects/components/CreateButton";
import ProjectsList from "@/features/projects/components/ProjectsList";

export default function Page() {

    return (
        <>
            <DashboardHeader
                title="projects"
                description="Create and manage all financial model templates across the platform."
                namespace="client.projects"
                DashboardHeaderButton={<CreateButton/>}
                breadcrumb={
                    <Breadcrumbs breadcrumbs={[
                        {title: "projects", href: projectsPath()}
                    ]}/>
                }
                icon={<Project/>}
            />
            <ProjectsList />
        </>
    );
}