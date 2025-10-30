// Page.tsx
"use client";

import {DetailHeader} from "@/features/projects/components/DetailHeader";
import {Separator} from "@/components/ui/separator";
import EmptyTemplates from "@/features/projects/components/EmptyTemplates";
import {useParams} from "next/navigation";
import {TemplateInstanceCard} from "@/features/projects/components/TemplateInstanceCard";
import {useProjects} from "@/features/projects/hooks/use-project";
import {TemplateInstanceType} from "@/features/projects/types";
import {useState} from "react";
import {DeleteTemplateAlert} from "@/features/projects/components/DeleteTemplateAlert";
import {EditTemplateDialog} from "@/features/projects/components/EditTemplateDialog";
import {TemplateCardSkeleton} from "@/features/templates/components/TemplateCardSkeleton";
import {useRouter} from "@/i18n/navigation";

export default function Page() {
    const params = useParams()
    const router = useRouter()

    const {useFetchProjectQuery, removeTemplate, isRemovingTemplate, updateTemplate} = useProjects()
    const {data: project, isLoading} = useFetchProjectQuery(params.id as string)

    // Delete Alert State
    const [showDeleteAlert, setShowDeleteAlert] = useState(false)
    const [templateToDelete, setTemplateToDelete] = useState<TemplateInstanceType | null>(null)

    // Edit Dialog State
    const [showEditDialog, setShowEditDialog] = useState(false)
    const [templateToEdit, setTemplateToEdit] = useState<TemplateInstanceType | null>(null)
    const [isUpdating, setIsUpdating] = useState(false)

    const templateInstances = project?.templates || []

    const handleEdit = (template: TemplateInstanceType) => {
        setTemplateToEdit(template)
        setShowEditDialog(true)
    }

    const handleEditSave = async (templateId: number, newName: string) => {
        setIsUpdating(true)
        try {

            await updateTemplate(templateId, newName)

            setShowEditDialog(false)
            setTemplateToEdit(null)
        } catch (error) {
            console.error('Error updating template:', error)
        } finally {
            setIsUpdating(false)
        }
    }

    const handleDuplicate = (template: TemplateInstanceType) => {
        // Add your duplicate logic here
        console.log('Duplicating template:', template)
    }

    const handleDeleteClick = (template: TemplateInstanceType) => {
        setTemplateToDelete(template)
        setShowDeleteAlert(true)
    }

    const handleDeleteConfirm = async () => {
        if (templateToDelete) {
            await removeTemplate(templateToDelete.id)
            setShowDeleteAlert(false)
            setTemplateToDelete(null)
        }
    }

    const handleHistory = (template: TemplateInstanceType) => {
        // Add your history logic here
        console.log('Viewing history for template:', template)
    }

    const handleClick = (template: TemplateInstanceType) => {
        return router.push(`/dashboard/projects/${project?.slug}/templates/${template.id}`)
    }


    return (
        <>
            <DetailHeader project={project} isLoading={isLoading}/>
            <div className="px-6">
                <Separator className="mt-6 mb-8"/>
                {
                    isLoading && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 p-4 mt-10">
                            {Array.from({length: 3}).map((_, index) => (
                                <TemplateCardSkeleton key={index}/>
                            ))}
                        </div>
                    )
                }
                {
                    templateInstances.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {templateInstances.map((templateInstance) => (
                                <TemplateInstanceCard
                                    onClick={handleClick}
                                    key={templateInstance.id}
                                    template={templateInstance}
                                    onEdit={handleEdit}
                                    onDuplicate={handleDuplicate}
                                    onDeleteClick={handleDeleteClick}
                                    onHistory={handleHistory}
                                    isDeleting={isRemovingTemplate}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="min-h-96 h-full">
                            <EmptyTemplates/>
                        </div>
                    )
                }
            </div>

            <EditTemplateDialog
                open={showEditDialog}
                onOpenChange={setShowEditDialog}
                template={templateToEdit}
                onSave={handleEditSave}
                isUpdating={isUpdating}
            />

            <DeleteTemplateAlert
                open={showDeleteAlert}
                onOpenChange={setShowDeleteAlert}
                template={templateToDelete}
                onConfirm={handleDeleteConfirm}
                isDeleting={isRemovingTemplate}
            />
        </>
    )
}