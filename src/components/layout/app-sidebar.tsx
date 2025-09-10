"use client";

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Shield, Video, Upload, ParkingCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-10 rounded-lg bg-primary/10 text-primary">
            <Shield className="size-6 text-sidebar-primary" />
          </div>
          <span className="font-semibold text-lg text-sidebar-foreground">AutoGuard AI</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/live"}
              tooltip={{ children: "Live Feed" }}
            >
              <Link href="/live">
                <Video />
                <span>Live Feed</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/upload"}
              tooltip={{ children: "Upload Footage" }}
            >
              <Link href="/upload">
                <Upload />
                <span>Upload Footage</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/parking"}
              tooltip={{ children: "Parking Guard" }}
            >
              <Link href="/parking">
                <ParkingCircle />
                <span>Parking Guard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
