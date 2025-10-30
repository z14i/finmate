"use client"

import {AppSidebar} from "@/app/[locale]/_navigation/sidebar/components/app-sidebar";
import {usePathname} from "next/navigation";
import {adminSections} from "@/app/[locale]/_navigation/sidebar/constants";
import {getActivePath} from "@/utils/get-active-path";
import {NavMain} from "@/app/[locale]/_navigation/sidebar/components/nav-main";


export function AdminSidebar() {
    const pathName = usePathname()
    const sidebarPaths = adminSections.flatMap((section) => section.sectionItems.map((item) => item.href))


    const {activeIndex} = getActivePath(pathName, sidebarPaths)

    const sidebarContent = (
        adminSections.map((section, idx) => (
            <NavMain section={section} key={idx} activeIndex={activeIndex}/>
        ))
    )
    return (
        <AppSidebar>
            {sidebarContent}
        </AppSidebar>
    )
}
