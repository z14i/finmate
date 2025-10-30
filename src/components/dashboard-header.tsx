import {cloneElement} from "react"
import {Separator} from "./ui/separator"
import {SidebarTrigger} from "./ui/sidebar"
import {useTranslations} from "next-intl"

type HeaderProps = {
    breadcrumb: React.ReactNode
    title?: string,
    icon?: React.ReactElement<{ className?: string }>
    description?: string,
    namespace?: string
    DashboardHeaderButton?: React.ReactNode
}

function DashboardHeader({title, icon, breadcrumb, description, namespace, DashboardHeaderButton}: HeaderProps) {
    const t = useTranslations(namespace);
    const translateWithFallback = (key: string): string => {
        return t.has?.(key) ? t(key) : key;
    };
    return (
        <>
            <div
                className=" gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                <div className="flex items-center gap-2 px-5 py-3 border-b h-16">
                    <SidebarTrigger className="-ml-1"/>
                    <Separator orientation="vertical" className="mr-2 h-6"/>
                    {breadcrumb}
                </div>
                <div className="flex flex-col space-y-4 w-full">

                    <div className="px-6 mt-4 flex flex-wrap items-center  gap-2 justify-between w-full">
                        <div className="flex flex-col  gap-2">
                            <div className="flex items-start md:items-center gap-2">
                                {icon && (
                                    <div
                                        className="size-10 bg-brand-secondary-lighter
                         rounded-full border border-brand-secondary-light
                          flex items-center justify-center ">
                                        {icon && cloneElement(icon, {
                                            className: "text-selected"
                                        })}
                                    </div>
                                )}
                                {title && (
                                    <h1 className="text-xl font-bold text-primary">{translateWithFallback("title")}</h1>
                                )
                                }
                            </div>

                            {description && (
                                <p className="text-brand-primary-text text-sm font-normal mt-2">
                                    {translateWithFallback("description")}
                                </p>
                            )
                            }
                        </div>
                        {DashboardHeaderButton}

                    </div>
                </div>
            </div>
        </>

    )
}

export default DashboardHeader