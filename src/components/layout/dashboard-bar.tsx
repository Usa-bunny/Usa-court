"use client";

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardNavbar } from "./dashboard-navbar";
import { cn } from "@/lib/utils";

export default function DashboardBar({
  user,
  layoutType,
  children,
}: {
  user: { username: string; role: string };
  layoutType: "sidebar" | "navbar";
  children: React.ReactNode;
}) {
  const isSidebar = layoutType === "sidebar";

  return (
    <SidebarProvider
      defaultOpen={false}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 16)",
        } as React.CSSProperties
      }
    >
      <div
        className={cn(
          "hidden md:block shrink-0 transition-all duration-300 ease-in-out",
          isSidebar
            ? "translate-x-0 opacity-100"
            : "-translate-x-full opacity-0 pointer-events-none **:data-[slot=sidebar-gap]:w-0! **:data-[slot=sidebar-container]:-translate-x-full!",
        )}
      >
        <DashboardSidebar user={user} />
      </div>

      <div className="flex flex-col flex-1 min-h-screen min-w-0 bg-sidebar overflow-x-hidden">
        <div
          className={cn(
            "sticky top-0 z-50 w-full overflow-hidden transition-all duration-300 ease-in-out",
            !isSidebar
              ? "h-16 translate-y-0 opacity-100"
              : "h-16 md:h-0 md:-translate-y-full md:opacity-0 md:pointer-events-none",
          )}
        >
          <DashboardNavbar user={user} />
        </div>

        <SidebarInset
          className={cn(
            "bg-background md:m-2 md:rounded-xl md:shadow-sm transition-all duration-300 ease-in-out",
            !isSidebar && "md:mt-0",
          )}
        >
          <div className="flex-1 p-4 md:p-6 lg:p-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
