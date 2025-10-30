import React from "react";
import {SidebarInset, SidebarProvider,} from "@/components/ui/sidebar"
import {AdminSidebar} from "@/app/[locale]/_navigation/sidebar/components/admin-sidebar";

// Use React.memo to prevent unnecessary re-renders
const AdminDashboardLayout = React.memo(function AdminDashboardLayout({
    children
}: { 
    children: React.ReactNode 
}) {
    return (
        <SidebarProvider>
            <AdminSidebar/>
            <SidebarInset className="overflow-hidden">
                {children}
            </SidebarInset>
        </SidebarProvider>
    );
});

// Add display name for better debugging
AdminDashboardLayout.displayName = "AdminDashboardLayout";

export default AdminDashboardLayout;
