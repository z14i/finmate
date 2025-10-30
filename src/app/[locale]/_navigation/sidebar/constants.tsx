import { SidebarSection } from "./types";

import Home from "@/components/icons/Home";
import NotificationHub from "@/components/icons/NotificationHub";
import Analytics from "@/components/icons/Analytics";
import Templates from "@/components/icons/Templates";
import Plans from "@/components/icons/Plans";
import ManageUsers from "@/components/icons/ManageUsers";
import ServiceRequests from "@/components/icons/ServiceRequests";
import Project from "@/components/icons/Project";
import Report from "@/components/icons/Report";
import Subscription from "@/components/icons/Subscription";
import Support from "@/components/icons/Support";

import {
    analyticsPath,
    homePath,
    manageUsersPath,
    notificationsPath,
    plansPath, profilePath,
    projectsPath,
    reportPath,
    serviceRequestsPath,
    subscriptionsPath,
    supportPath,
    templatesPath
} from "@/paths";
import {UserCircleIcon} from "lucide-react";

export const sectionBase = "common.sidebar.sections";
export const itemBase = "common.sidebar.items";

export const adminSections: SidebarSection[] = [
    {
        title: `${sectionBase}.operations`,
        sectionItems: [
            {
                itemIndex: 0,
                name: `${itemBase}.home`,
                href: homePath(),
                icon: Home
            },
            {
                itemIndex: 1,
                name: `${itemBase}.notifications`,
                href: notificationsPath(),
                icon: NotificationHub
            },
            {
                itemIndex: 2,
                name: `${itemBase}.analytics`,
                href: analyticsPath(),
                icon: Analytics
            }
        ]
    },
    {
        title: `${sectionBase}.platform`,
        sectionItems: [
            {
                itemIndex: 3,
                name: `${itemBase}.templates`,
                href: templatesPath(),
                icon: Templates
            },
            {
                itemIndex: 4,
                name: `${itemBase}.plans`,
                href: plansPath(),
                icon: Plans
            },
            {
                itemIndex: 5,
                name: `${itemBase}.manageUsers`,
                href: manageUsersPath(),
                icon: ManageUsers
            },
            {
                itemIndex: 6,
                name: `${itemBase}.serviceRequests`,
                href: serviceRequestsPath(),
                icon: ServiceRequests
            }
        ]
    }
];

export const clientSections: SidebarSection[] = [
    {
        title: `${sectionBase}.workspace`,
        sectionItems: [
            {
                itemIndex: 0,
                name: `${itemBase}.home`,
                href: homePath(),
                icon: Home
            },
            {
                itemIndex: 1,
                name: `${itemBase}.templateLibrary`,
                href: templatesPath(),
                icon: Templates
            },
            {
                itemIndex: 2,
                name: `${itemBase}.projects`,
                href: projectsPath(),
                icon: Project
            },
            {
                itemIndex: 3,
                name: `${itemBase}.reports`,
                href: reportPath(),
                icon: Report
            }
        ]
    },
    {
        title: `${sectionBase}.account`,
        sectionItems: [
            {
                itemIndex: 4,
                name: `${itemBase}.subscriptions`,
                href: subscriptionsPath(),
                icon: Subscription
            },
            {
                itemIndex: 5,
                name: `${itemBase}.support`,
                href: supportPath(),
                icon: Support
            },
            {
                itemIndex: 5,
                name: `${itemBase}.profile`,
                href: profilePath(),
                icon: UserCircleIcon
            }
        ]
    }
];
