
export type SidebarSection = {
    title: string,
    sectionItems: SectionItem[]
}

export type SectionItem = {
    itemIndex: number,
    name: string,
    href: string,
    icon: React.FC<React.SVGProps<SVGSVGElement>>
}