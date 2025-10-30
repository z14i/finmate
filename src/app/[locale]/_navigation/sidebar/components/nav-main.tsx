import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
} from "@/components/ui/sidebar"
import { SidebarSection } from "../types"
import SidebarSectionItem from "./sidebar-section-item"
import { useTranslations } from "next-intl"

type NavMainProps = {
    section: SidebarSection,
    activeIndex: number
}
export function NavMain({section,activeIndex}: NavMainProps) {
    const t = useTranslations();
    const {title, sectionItems} = section
    return (
        <SidebarGroup className="p-2 group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>{t(title)}</SidebarGroupLabel>
            <SidebarMenu>
                {sectionItems.map((item, idx) => (
                    <SidebarSectionItem item={item} key={idx} isActive= {activeIndex === item.itemIndex}/>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    )
}
