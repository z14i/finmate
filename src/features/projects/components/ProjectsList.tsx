"use client"

import {useProjects} from "@/features/projects/hooks/use-project"
import ProjectCard from "@/features/projects/components/ProjectCard"
import ProjectCardSkeleton from "@/features/projects/components/ProjectCardSkeleton"
import EmptyProjects from "@/features/projects/components/EmptyProjects";
import {useRouter} from "@/i18n/navigation";

export default function ProjectsList() {

    const router = useRouter()

    const {useFetchProjectsQuery, deleteProject, isDeleting} = useProjects()
    const {data: projectsResponse, isLoading} = useFetchProjectsQuery()

    const projects = projectsResponse?.data || []

    const handleEdit = (project: any) => {
        
       return router.push(`/dashboard/projects/${project.slug}/edit`)
    }

    const handleDuplicate = () => {
        // Add your duplicate logic here
    }

    const handleDelete = async (id: string) => {
        return await deleteProject(id)
    }

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 p-4 mt-10">
                {Array.from({length: 6}).map((_, index) => (
                    <ProjectCardSkeleton key={index}/>
                ))}
            </div>
        )
    }

    return (
        <div className="mt-10">
            {projects.length === 0 ? (
                <EmptyProjects/>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 p-4">
                    {projects.map((project: any, index: number) => (
                        <ProjectCard
                            key={project.id || index}
                            project={project}
                            onEdit={handleEdit}
                            onDuplicate={handleDuplicate}
                            onDelete={handleDelete}
                            isDeleting={isDeleting}
                        />
                    ))}
                </div>
            )}
        </div>

    )
}
