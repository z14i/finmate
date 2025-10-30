"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { UserRole } from "@/types/user";
import { cache } from "react";

// Cache the role check to avoid repeated cookie reads
const getUserRole = cache(async () => {
  const userRole = (await cookies()).get('userRole')?.value as UserRole | undefined;
  return userRole;
});

export default async function DashboardPage() {
  // Get user role from cookies
  const userRole = await getUserRole();
  
  // Redirect based on role
  if (userRole === UserRole.Admin) {
    redirect('./dashboard/admin');
  } else if (userRole === UserRole.Client) {
    redirect('./dashboard/client');
  } else {
    // If no valid role, redirect to login
    redirect('/login');
  }
} 