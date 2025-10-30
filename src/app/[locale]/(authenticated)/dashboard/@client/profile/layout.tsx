"use client"

import type React from "react"
import {cn} from "@/lib/utils"
import Link from "next/link"
import DashboardHeader from "@/components/dashboard-header";
import Breadcrumbs from "@/components/breadcrumbs";
import {profilePath} from "@/paths";
import {usePathname} from "@/i18n/navigation";
import {useTranslations} from "next-intl";

export default function ProfileLayout({children}: { children: React.ReactNode }) {
    const pathname = usePathname()

    const t = useTranslations("client.profile")

    const navigation = [
        {name: "Account", href: "/dashboard/profile/account", current: pathname === "/dashboard/profile/account"},
        {name: "Security", href: "/dashboard/profile/security", current: pathname === "/dashboard/profile/security"},
    ]

    return (
        <>
            <DashboardHeader
                title="title"
                description="description"
                namespace="client.profile"
                breadcrumb={
                    <Breadcrumbs breadcrumbs={[
                        {title: "Profile", href: profilePath()}
                    ]}/>
                }
            />

            <div className="p-6">
                <div className="pb-4 border-b flex gap-4 mb-8">
                    {navigation.map((item) => (
                        <Link href={item.href} key={item.name} className="w-fit">
                            <h1
                                className={cn("tracking-tight decoration-brand-primary-default font-medium text-base", {
                                    "underline underline-offset-[23px] text-brand-primary-default": item.current,
                                })}
                            >
                                {t(item.name)}
                            </h1>
                        </Link>
                    ))}
                </div>
                {children}
            </div>
        </>

    )
}
