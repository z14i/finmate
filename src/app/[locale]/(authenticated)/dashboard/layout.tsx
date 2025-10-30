"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useGetCurrentUserQuery } from "@/store/services/authApi";
import { UserRole } from "@/types/user";

type DashboardLayoutProps = {
  admin: React.ReactNode;
  client: React.ReactNode;
};

export default function DashboardLayout({ admin, client }: DashboardLayoutProps) {
  const { data: user, isLoading, isError } = useGetCurrentUserQuery();
  const locale = useLocale();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      const unauthorized =
        isError ||
        !user ||
        (user.role !== UserRole.Admin && user.role !== UserRole.Client);

      if (unauthorized) {
        router.replace(`/${locale}/login`);
      }
    }
  }, [isLoading, isError, user, locale, router]);

  return user?.role === UserRole.Admin ? admin : client;
}
