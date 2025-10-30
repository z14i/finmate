import React from "react";
import {SidebarInset, SidebarProvider,} from "@/components/ui/sidebar"
import {ClientSidebar} from "@/app/[locale]/_navigation/sidebar/components/client-sidebar";

// Use React.memo to prevent unnecessary re-renders
const ClientDashboardLayout = React.memo(function ClientDashboardLayout({
  children
}: { 
  children: React.ReactNode 
}) {
    return (
        <SidebarProvider>
            <ClientSidebar/>
            <SidebarInset className="overflow-hidden">
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
});

// Add display name for better debugging
ClientDashboardLayout.displayName = "ClientDashboardLayout";

export default ClientDashboardLayout;
