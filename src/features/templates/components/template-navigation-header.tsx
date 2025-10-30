"use client"
import Breadcrumbs from "@/components/breadcrumbs"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { templatePath, templatesPath } from "@/paths"
import { Ellipsis } from "lucide-react"
import { useTranslations } from "next-intl"
import { TemplateInfo } from "../types"
type TemplateNavigationHeaderProps = {
    template: TemplateInfo
    showModal: (modalId: string) => void
}
function TemplateNavigationHeader({template, showModal}: TemplateNavigationHeaderProps) {
    const t = useTranslations("client.templates-library.buttons")
    
  return (
    <>
        <div className="flex flex-col h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
        <div className="flex w-full">
             <div className="flex w-full items-center gap-2 px-5 py-3">
                <SidebarTrigger className="-ml-1"/>
                <Separator orientation="vertical" className="mr-2 h-6"/>
                <Breadcrumbs breadcrumbs={[
                    {title: "templateLibrary", href:templatesPath()},
                    {title: template.title, href:templatePath(template.id)}
                ]}/>
            </div>
            <div className="flex justify-end items-center gap-3 me-3">
                 <Button variant="brand" className="w-[138px]" onClick={() => showModal("template-selection")}>
                     {/* <Link href={templatePath(template.id)}>{t("useTemplate")}</Link> */}
                     {t("useTemplate")}
                </Button>
                <Ellipsis />
            </div>
        </div>
           
           <Separator orientation="horizontal"/>

        </div>
    </>
  )
}

export default TemplateNavigationHeader