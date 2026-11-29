"use client";

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardNavbar } from "./dashboard-navbar";

export default function DashboardBar({
  user,
  layoutType,
  children,
}: {
  user: { username: string; role: string };
  layoutType: "sidebar" | "navbar";
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 16)",
        } as React.CSSProperties
      }
    >
      {/* Render Sidebar hanya jika layoutType === 'sidebar' */}
      {layoutType === "sidebar" && <DashboardSidebar user={user} />}

      <SidebarInset>
        {/* 
          TRIK: 
          Jika mode sidebar, Navbar hanya ditampilkan di MOBILE (md:hidden).
          Jika mode navbar, Navbar ditampilkan di SEMUA UKURAN LAYAR.
        */}
        <div className={layoutType === "sidebar" ? "md:hidden" : "block"}>
          <DashboardNavbar user={user} />
        </div>

        <div className="flex flex-1 flex-col p-4 md:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}