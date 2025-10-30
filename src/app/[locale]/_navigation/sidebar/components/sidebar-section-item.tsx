import { SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { SectionItem as SectionItemType} from "../types"
import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import { Link } from "@/i18n/navigation"
type SectionItemProps = {
  item: SectionItemType,
  isActive?:boolean
}

function SidebarSectionItem({item, isActive}: SectionItemProps) {
  const t = useTranslations();
  const Icon = item.icon
  
  return (
      <SidebarMenuItem key={item.name} className={cn(isActive && "text-selected")}>
        <SidebarMenuButton asChild>
            <Link href={item.href}>
            <Icon />
                <span>{t(item.name)}</span>
            </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>

  )
}

export default SidebarSectionItem