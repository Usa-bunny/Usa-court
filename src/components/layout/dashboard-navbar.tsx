"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { menuItems } from "./nav-items";
import { NavUser } from "./nav-user";
import { MobileNav } from "./mobile-nav";

export function DashboardNavbar({
  user,
}: {
  user: { username: string; role: string };
}) {
  const pathname = usePathname();
  const currentMenu = menuItems[user.role as keyof typeof menuItems] || [];

  return (
    <header className="sticky top-0 z-50 w-full bg-sidebar">
      <div className="flex h-16 items-center px-4 md:px-6 justify-between max-w-screen-2xl mx-auto gap-4">
        <div className="flex items-center gap-6 overflow-hidden w-full">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg hidden sm:block">
              Sewa Lapangan
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 overflow-x-auto whitespace-nowrap [&::-webkit-scrollbar]:hidden py-2">
            {currentMenu.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:block">
            <NavUser
              user={{
                name: user.username,
                email: `${user.role}@usacourt.com`,
                avatar: "",
              }}
            />
          </div>
          <MobileNav user={user} />
        </div>
      </div>
    </header>
  );
}
