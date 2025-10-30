"use client"

import TemplateNavigationHeader from "@/features/templates/components/template-navigation-header"
import TemplateOverview from "@/features/templates/components/template-overview"
import {templateInfo} from "@/features/templates/constants"
import {useParams} from "next/navigation";
import {useFetchTemplateQuery} from "@/store/services/templateApi";
import TemplateOverviewSkeleton from "@/features/templates/components/template-overview-skeleton";
import { useModal } from "@/features/templates/hooks/use-modal";


function TemplatePage() {
    const params = useParams()
    const {showModal,activeModalId, isModalActive, resetFlow, goBack} = useModal()

    const {data: template, isLoading} = useFetchTemplateQuery(params.templateId as string)

    if (!isLoading && !template) {
        return <div>Template not found</div>
    }

    return (
        <div>
                <TemplateNavigationHeader template={templateInfo} showModal={showModal}/>

            {isLoading ? (
                <TemplateOverviewSkeleton/>
            ) : (
                <TemplateOverview template={template!} activeModalId={activeModalId} isModalActive={isModalActive} resetFlow={resetFlow} goBack={goBack} showModal={showModal}/>
            )}
        </div>
    )
}

export default TemplatePage