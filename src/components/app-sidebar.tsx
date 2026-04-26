"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Settings, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { logout } from "@/lib/auth-actions";
import type { Profile } from "@/types/database";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Contactos", url: "/dashboard/contacts", icon: Users },
  { title: "Configuración", url: "/dashboard/settings", icon: Settings },
];

interface AppSidebarProps {
  profile: Profile | null;
  accountName: string;
}

export function AppSidebar({ profile, accountName }: AppSidebarProps) {
  const pathname = usePathname();

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-white/10 px-5 py-4">
        <div className="space-y-0.5">
          <Image
            src="/pixel-maker-isologo-text-white.svg"
            alt="Pixel Maker"
            width={140}
            height={32}
            className="object-contain"
            priority
          />
          <p className="text-[11px] text-white/40 pl-0.5 truncate max-w-35">{accountName}</p>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 pt-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/30 text-[10px] uppercase tracking-widest mb-1 px-3">
            Menú
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {navItems.map((item) => {
                const active = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      render={<Link href={item.url} />}
                      isActive={active}
                      className={
                        active
                          ? "bg-linear-to-r from-fuchsia-500/20 to-violet-500/10 text-fuchsia-400 font-medium"
                          : "text-white/60 hover:text-white hover:bg-white/5"
                      }
                    >
                      <item.icon className={`h-4 w-4 ${active ? "text-fuchsia-400" : ""}`} />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
              <Avatar className="h-8 w-8 border border-fuchsia-500/30">
                <AvatarFallback className="bg-linear-to-br from-fuchsia-500 to-violet-600 text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-sm font-medium text-white truncate">
                  {profile?.full_name ?? "Usuario"}
                </span>
                <span className="text-[11px] text-white/40 truncate">{profile?.email}</span>
              </div>
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <form action={logout}>
              <SidebarMenuButton
                render={<button type="submit" className="w-full" />}
                className="text-white/50 hover:text-white hover:bg-white/5"
              >
                <LogOut className="h-4 w-4" />
                <span>Cerrar sesión</span>
              </SidebarMenuButton>
            </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
