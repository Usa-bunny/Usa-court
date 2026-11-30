"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import { menuItems } from "./nav-items";
import { NavUser } from "./nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupContent,
  useSidebar,
} from "@/components/ui/sidebar";

export function DashboardSidebar({ user }: { user: { username: string; role: string } }) {
  const pathname = usePathname();
  const currentMenu = menuItems[user.role as keyof typeof menuItems] || [];
  const { setOpen } = useSidebar();
  const [isPinned, setIsPinned] = useState(false);

  return (
    <Sidebar 
      collapsible="icon" 
      variant="inset"
      onMouseEnter={() => !isPinned && setOpen(true)}
      onMouseLeave={() => !isPinned && setOpen(false)}
      className="transition-all duration-300"
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={
              <Link href="/" className="flex items-center w-full justify-center group-data-[state=expanded]:justify-start">
                <div className="bg-primary text-primary-foreground p-1.5 rounded-md shrink-0">
                  <LayoutDashboard className="h-5 w-5" />
                </div>
                <span className="text-base font-semibold group-data-[state=collapsed]:hidden ml-2">Sewa Lapangan</span>
              </Link>
            } />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent className="flex flex-col gap-2 mt-4">
            <SidebarMenu>
              {currentMenu.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton 
                      isActive={isActive}
                      tooltip={item.title}
                      render={
                        <Link href={item.href} className="flex items-center w-full justify-center group-data-[state=expanded]:justify-start">
                          <Icon className="h-5 w-5 shrink-0" />
                          <span className="group-data-[state=collapsed]:hidden ml-2">{item.title}</span>
                        </Link>
                      }
                    />
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <NavUser 
          user={{ name: user.username, email: `${user.role}@usacourt.com`, avatar: "" }} 
          isSidebarMode={true}
          isPinned={isPinned}
          onTogglePin={() => {
            const newPinnedState = !isPinned;
            setIsPinned(newPinnedState);
            if (newPinnedState) setOpen(true);
          }}
        />
      </SidebarFooter>
    </Sidebar>
  );
}