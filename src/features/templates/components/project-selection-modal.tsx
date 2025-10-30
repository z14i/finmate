"use client"

import { Button } from "@/components/ui/button"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { ArrowLeft, Folder } from "lucide-react"
import { useState } from "react"
import { useFetchProjectsQuery } from "@/store/services/projectApi"
import { Modal } from "@/components/modal"

interface ProjectSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  onBack: () => void
  onProjectSelected: (projectId: string) => void
  isLoading:boolean
  hideBackdrop?: boolean
}
export function ProjectSelectionModal({ 
  isOpen, 
  onClose, 
  onBack,
  onProjectSelected,
  isLoading,
  hideBackdrop = false
}: ProjectSelectionModalProps) {
    const {
        data: projects,
      } = useFetchProjectsQuery();
  const [selectedProject, setSelectedProject] = useState<string>("")
  const handleAddProject = () => {
    if (selectedProject) {
      onProjectSelected(selectedProject)
    }
  }

  const backButton = (
    <>
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0" onClick={onBack}>
                <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="w-px h-6 bg-border"></div>
    </>
    
  )
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      backButton = {backButton}
      title="Add to existing project"
      maxWidth="full"
      hideBackdrop={hideBackdrop}
    >
       <div className="px-6 space-y-2 w-full">
        <div className="space-y-1 max-w-[450px]">
          <label className="text-sm text-foreground">Select a project</label>
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-full h-10">
              <div className="flex items-center gap-2 w-full overflow-hidden">
                <Folder className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <SelectValue placeholder="Choose a project..." className="truncate flex-1"/>
              </div>
            </SelectTrigger>
            <SelectContent side="bottom" align="start" className="flex max-h-40 overflow-y-auto" >
                {
                    projects?.data.map((project) => (
                        <SelectItem key={project.id} value={project.id}>{project.name}</SelectItem>
                    ))
                }
            </SelectContent>
          </Select>
        </div>
        <div>
            <Button
            className="w-full h-12 bg-[#265875] hover:bg-[#265875] text-white font-medium" 
            disabled={!selectedProject || isLoading}
            onClick={handleAddProject}
            >
            Add to project and use
            </Button>
        </div>
        </div>
    </Modal>
  )
} 