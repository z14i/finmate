import TemplateHeader from "./template-header"
import TemplateInfo from "./template-info"
import TemplateSamples from "./template-samples"
import {TemplateType} from "../types"
import {templateInfo} from "@/features/templates/constants";
import { ModalContainer } from "@/components/modal-container";
import { TemplateSelectionModal } from "./template-selection-modal";
import { ProjectSelectionModal } from "./project-selection-modal";
import { useAssignTemplateMutation } from "@/store/services/projectApi";
import { toast } from "sonner";

function TemplateOverview({template, activeModalId, isModalActive, resetFlow, goBack, showModal}: { template: TemplateType, activeModalId: string | null, isModalActive: (modalId: string) => boolean, resetFlow: () => void, goBack: () => void, showModal: (modalId: string) => void }) {

    const [assignTemplate, { 
        isLoading, 
      }] = useAssignTemplateMutation();
      const handleChooseProject = () => {
        showModal('project-selection')
      }
      const handleProjectSelected = async(projectId: string) => {
        try {
            const response  = await assignTemplate({
                id: projectId,
                name: `${template.name}`,
                templateId: template.id.toString()
              }).unwrap()
            toast.success(response?.message)
        }catch (err){
            if (err && typeof err === 'object' && 'data' in err) {
                toast.error((err as any).data?.message || 'Failed to assign template');
              } else {
                toast.error('An unexpected error occurred');
              }
        }finally { 
            resetFlow()
        }
      }
    const isAnyModalOpen = activeModalId !== null
    return (
        <div className="flex-1 container mx-auto px-4 py-6">
            <TemplateHeader  template={template} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
                <div>
                    <TemplateInfo description={templateInfo['description']} sections={templateInfo['sections']}/>
                </div>
                <div className="flex justify-start md:justify-end">
                    <TemplateSamples financialStatements={templateInfo['financialStatements']}/>
                </div>
            </div>
            <ModalContainer isAnyModalOpen={isAnyModalOpen}>
                <TemplateSelectionModal 
                isOpen={isModalActive('template-selection')} 
                onClose={resetFlow}
                onChooseProject={handleChooseProject}
                hideBackdrop={true}
                />
                
                <ProjectSelectionModal 
                isOpen={isModalActive('project-selection')} 
                onClose={resetFlow}
                onBack={goBack}
                onProjectSelected={handleProjectSelected}
                hideBackdrop={true}
                isLoading={isLoading}
                />
            </ModalContainer>

        </div>
    )
}

export default TemplateOverview