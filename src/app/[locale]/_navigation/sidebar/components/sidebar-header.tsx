import Logo from "@/components/icons/logo"
import { SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Link } from "@/i18n/navigation"

type SidebarHeaderProps = {
    user: {
        name: string
        email: string
        avatar: string
        role?: string
    }
}

function sidebarHeader({user}: SidebarHeaderProps) {
  return (
    <SidebarHeader>
        <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild>
                    <Link href="#">
                        <div className="
                        flex
                         aspect-square 
                         size-8 
                         items-center
                         justify-center
                         rounded-lg
                        bg-brand-primary-default
                         text-sidebar-primary-foreground">
                            <Logo className="size-4"/>
                        </div>
                        <div className="grid flex-1 text-start text-sm leading-tight">
                            <span className="truncate font-semibold">Finmate Pro</span>
                            <span className="truncate text-xs">{user.role || 'User'}</span>
                        </div>
                    </Link>
                    </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    </SidebarHeader>
)
}

export default sidebarHeader