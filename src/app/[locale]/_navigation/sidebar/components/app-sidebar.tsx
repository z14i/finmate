"use client"

import {NavUser} from "@/app/[locale]/_navigation/sidebar/components/nav-user"
import {Sidebar, SidebarContent, SidebarFooter} from "@/components/ui/sidebar"
import {useLocale} from "use-intl";
import SidebarHeader from "./sidebar-header"
import {ComponentProps, ReactNode} from "react";
import {useAuth} from "@/features/auth/hooks/use-auth";
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {usePathname, useRouter} from "@/i18n/navigation";
import {alexandriaFont, giestFont} from "@/lib/fonts";

export function AppSidebar({props, children}: { props?: ComponentProps<typeof Sidebar>, children: ReactNode }) {
    const locale = useLocale();
    const {user} = useAuth();
    const router = useRouter();
    const pathname = usePathname();


    const userForNav = {
        name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "",
        email: user?.email || "",
        avatar: "/avatars/default.jpg",
        role: user?.role || ""
    };

    const handleLanguageChange = (value: 'en' | 'ar') => {
        router.replace(pathname, {locale: value});
    };

    return (
        <Sidebar collapsible="offcanvas" {...props} side={locale === 'ar' ? 'right' : 'left'}>
            <SidebarHeader user={userForNav}/>
            <SidebarContent>
                {
                    children
                }
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={userForNav}/>
                <Tabs
                    defaultValue={locale}
                    onValueChange={(value) => {
                        handleLanguageChange(value as 'en' | 'ar');
                    }}
                >
                    <TabsList className="!h-10 w-full rounded-sm">
                        <TabsTrigger value="en" className={`h-8 w-full rounded-sm !shadow-none ${giestFont.className}`}>
                            <span className="text-foxcode-primary-600">{'English'}</span>
                        </TabsTrigger>
                        <TabsTrigger value="ar"
                                     className={`h-8 w-full rounded-sm !shadow-none ${alexandriaFont.className}`}>
                            <span className="text-foxcode-primary-600">{'العربية'}</span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </SidebarFooter>
        </Sidebar>
    )
}
