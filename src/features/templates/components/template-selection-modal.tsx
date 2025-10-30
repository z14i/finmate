"use client"

import { Button } from "@/components/ui/button"
import {  FolderPlus, Plus, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Modal } from "@/components/modal"

interface TemplateSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  onChooseProject: () => void
  hideBackdrop?: boolean
}

export function TemplateSelectionModal({ 
  isOpen, 
  onClose, 
  onChooseProject,
  hideBackdrop = false
}: TemplateSelectionModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="How would you like to use this template?"
      maxWidth="full"
      hideBackdrop={hideBackdrop}
      className="sm"
    >
      <div className="grid grid-cols-1 gap-4">
        <Card className="border border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-6 h-6 text-teal-600">
              <FolderPlus className="w-6 h-6" />
            </div>
            <div>
                <div className="flex flex-col w-full">
                    <h3 className="font-semibold text-gray-900 mb-2">New Project</h3>
                    <ul className="text-sm text-gray-600 space-y-1 mb-4">
                        <li>• Start fresh by creating a new project with this template.</li>
                        <li>• You'll be able to name the project, assign a color/label, and begin editing right away.</li>
                    </ul>
                    </div>
                    
                    <Button className="w-full justify-start text-[#265875] bg-transparent hover:bg-teal-50 border-none shadow-none p-0 h-auto font-normal -ms-1" asChild>
                        <Link href={"/dashboard/projects/create"}>
                            <Plus className="w-4 h-4 me-2" />
                            Create New Project
                        </Link>
                        
                    </Button>
                </div>
            
          </div>
        </CardContent>
      </Card>
        
        <Card className="border border-gray-200">
            <CardContent className="p-4">
            <div className="flex items-start gap-3 mb-2">
                <div className="flex-shrink-0 w-6 h-6 text-teal-600">
                <FolderPlus className="w-6 h-6" />
                </div>
                <div className="flex flex-col w-full">
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Add to Existing Project</h3>
                        <ul className="text-sm text-gray-600 space-y-1 mb-4">
                            <li>• Add this template to one of your current projects.</li>
                            <li>• Your existing project data and structure will remain intact.</li>
                        </ul>
                    </div>
                    <div>
                        <Button className="w-full justify-start text-left text-[#265875] bg-transparent hover:bg-teal-50 border-none shadow-none p-0 h-auto font-normal" onClick={onChooseProject}>
                            Choose Project
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
            
            </CardContent>
        </Card>
      </div>
    </Modal>
  )
} 