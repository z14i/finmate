"use client"
import Breadcrumbs from "@/components/breadcrumbs"
import {Button} from "@/components/ui/button"
import {Separator} from "@/components/ui/separator"
import {SidebarTrigger} from "@/components/ui/sidebar"
import {projectPath, projectsPath} from "@/paths"
import {Eye, EyeOff, History} from "lucide-react"
// import { useTranslations } from "next-intl"

type NavigationHeaderProps = {
    projectId: string
    projectTemplateName: string
    isPreviewHidden: boolean
    onTogglePreview: () => void
}

function NavigationHeader({
                              projectId, projectTemplateName, isPreviewHidden,
                              onTogglePreview,
                          }: NavigationHeaderProps) {
    // const t = useTranslations("client.templates-library.buttons")

    return (
        <>
            <div
                className="flex flex-col  shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 bg-white">
                <div className="flex w-full">
                    <div className="flex w-full items-center gap-2 px-5 py-3">
                        <SidebarTrigger className="-ml-1"/>
                        <Separator orientation="vertical" className="mr-2 h-6"/>
                        <Breadcrumbs breadcrumbs={[
                            {title: "projects", href: projectsPath()},
                            {title: projectId, href: projectPath(projectId)},
                            {title: projectTemplateName}
                        ]}/>
                    </div>
                    <div className="flex justify-end items-center gap-3 me-3">
                        <div className="flex flex-row gap-3">
                            <Button variant="outline" size="sm" onClick={onTogglePreview}>
                                {isPreviewHidden ? (
                                    <>
                                        <Eye className="w-4 h-4 mr-2"/>
                                        Show Preview
                                    </>
                                ) : (
                                    <>
                                        <EyeOff className="w-4 h-4 mr-2"/>
                                        Hide Preview
                                    </>
                                )}
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => {
                            }}>
                                <History/>
                                Show Version History
                            </Button>

                            <Button variant="brand" size="sm" onClick={() => {
                            }}>
                                Generate Report
                            </Button>
                        </div>

                    </div>
                </div>

                <Separator orientation="horizontal"/>

            </div>
        </>
    )
}

export default NavigationHeader