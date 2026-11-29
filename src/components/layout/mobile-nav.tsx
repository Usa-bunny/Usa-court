"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { menuItems } from "./nav-items";
import { NavUser } from "./nav-user";

export function MobileNav({ user }: { user: { username: string; role: string } }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const currentMenu = menuItems[user.role as keyof typeof menuItems] || [];

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button variant="outline" size="icon" className="md:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        }
      />
      {/* Gunakan flex-col agar NavUser bisa didorong ke bawah */}
      <SheetContent side="right" className="w-72 p-0 flex flex-col h-full">
        <SheetTitle className="sr-only">Menu Navigasi</SheetTitle>
        
        {/* Bagian Atas: Logo & Menu */}
        <div className="p-4 flex-1 overflow-y-auto">
          <div className="flex items-center gap-2 mb-6 mt-2">
            <LayoutDashboard className="h-5 w-5 text-primary" />
            <span className="font-bold text-lg">Sewa Lapangan</span>
          </div>
          
          <nav className="flex flex-col space-y-2">
            {currentMenu.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.title}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bagian Bawah: Profil User */}
        <div className="border-t p-4 bg-muted/20">
          <NavUser 
            user={{ 
              name: user.username, 
              email: `${user.role}@usacourt.com`, 
              avatar: "" 
            }} 
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}