"use client"

import {useParams} from "next/navigation";
import ThreeStatementCompactTemplate from "@/features/templates/components/project-tempaltes/3-statement-compact-template/ThreeStatementCompactTemplate";
import FeasibilityModelTemplate from "@/features/templates/components/project-tempaltes/feasibility-model/FeasibilityModelTemplate";
import {useProjects} from "@/features/projects/hooks/use-project";
import NavigationHeader from "@/features/templates/components/project-tempaltes/navigation-header";
import {useState} from "react";
export default function Page() {
    const params = useParams();
    const projectId = params?.id
    const { useFetchProjectTemplateQuery } = useProjects();
    const { data: projectTemplate, isSuccess, isLoading } = useFetchProjectTemplateQuery(params.templateId as string);
    const [isPreviewHidden, setIsPreviewHidden] = useState(false)
    const togglePreview = () => {
        setIsPreviewHidden(!isPreviewHidden)
    }


    if (isLoading) {
        return <div>Loading template...</div>;
    }

    if (isSuccess && projectTemplate?.template?.name) {
        switch (projectTemplate.template.name) {
            case '3-Statement Compact':
                return (
                    <div className="h-screen w-full bg-gray-50 overflow-hidden flex flex-col">
                        <NavigationHeader
                            isPreviewHidden={isPreviewHidden}
                            onTogglePreview={togglePreview}
                            projectId={projectId as string} projectTemplateName={projectTemplate.name} />
                        <ThreeStatementCompactTemplate
                            isPreviewHidden={isPreviewHidden} />
                    </div>

                )
            case 'Feasibility Model':
                return (
                    <div className="h-screen w-full bg-gray-50 overflow-hidden flex flex-col">
                        <NavigationHeader
                            isPreviewHidden={isPreviewHidden}
                            onTogglePreview={togglePreview}
                            projectId={projectId as string} projectTemplateName={projectTemplate.name} />
                        <FeasibilityModelTemplate
                            isPreviewHidden={isPreviewHidden} />
                    </div>

                )
            default:
                return <div>Loading template...</div>
        }
    }

}