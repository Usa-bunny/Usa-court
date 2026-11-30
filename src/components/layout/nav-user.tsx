"use client";

import { LogOut, PanelLeft, PanelTop, MoreVertical, Pin, PinOff } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { logoutAction } from "@/actions/auth.action";
import { setLayoutPreference } from "@/actions/layout.action";

export function NavUser({
  user,
  isPinned,
  onTogglePin,
  isSidebarMode = false,
}: {
  user: {
    name: string;
    email: string;
    avatar: string;
  };
  isPinned?: boolean;
  onTogglePin?: () => void;
  isSidebarMode?: boolean;
}) {
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                <Avatar className="h-8 w-8 rounded-lg shrink-0">
                  <AvatarFallback className="rounded-lg uppercase">
                    {user.name.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[state=collapsed]:hidden">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>
                <MoreVertical className="ml-auto size-4 group-data-[state=collapsed]:hidden" />
              </SidebarMenuButton>
            }
          />

          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg shrink-0">
                    <AvatarFallback className="rounded-lg uppercase">
                      {user.name.substring(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground px-2">Tampilan</DropdownMenuLabel>

              <DropdownMenuItem
                onClick={() => setLayoutPreference("sidebar")}
                className="cursor-pointer"
              >
                <PanelLeft className="mr-2 h-4 w-4" />
                Mode Sidebar
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => setLayoutPreference("navbar")}
                className="cursor-pointer"
              >
                <PanelTop className="mr-2 h-4 w-4" />
                Mode Navbar
              </DropdownMenuItem>

              {isSidebarMode && (
                <DropdownMenuItem onClick={onTogglePin} className="cursor-pointer">
                  {isPinned ? (
                    <>
                      <PinOff className="mr-2 h-4 w-4" />
                      Lepas Kunci Sidebar
                    </>
                  ) : (
                    <>
                      <Pin className="mr-2 h-4 w-4" />
                      Kunci Sidebar (Expand)
                    </>
                  )}
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <form action={logoutAction} className="w-full">
              <DropdownMenuItem className="text-red-600 cursor-pointer p-0">
                <button type="submit" className="flex w-full items-center px-2 py-1.5 text-sm outline-none">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </button>
              </DropdownMenuItem>
            </form>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}