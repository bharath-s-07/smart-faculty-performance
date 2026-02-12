"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  BarChart3,
  MessageSquare,
  FileText,
  Bell,
  FolderOpen,
  CalendarDays,
  Settings,
  LogOut,
  GraduationCap,
} from "lucide-react"
import { useRole } from "@/lib/role-context"
import { RoleSwitcher } from "@/components/role-switcher"
import { cn } from "@/lib/utils"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "faculty", "student"] },
  { href: "/dashboard/faculty-performance", label: "Faculty Performance", icon: BarChart3, roles: ["admin", "faculty"] },
  { href: "/dashboard/feedback", label: "Feedback", icon: MessageSquare, roles: ["admin", "faculty", "student"] },
  { href: "/dashboard/reports", label: "Reports", icon: FileText, roles: ["admin", "faculty"] },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, roles: ["admin", "faculty", "student"] },
  { href: "/dashboard/documents", label: "Documents", icon: FolderOpen, roles: ["admin", "faculty"] },
  { href: "/dashboard/academic-events", label: "Academic Events", icon: CalendarDays, roles: ["admin", "faculty", "student"] },
  { href: "/dashboard/settings", label: "Settings", icon: Settings, roles: ["admin", "faculty", "student"] },
]

export function AppSidebar() {
  const { role } = useRole()
  const pathname = usePathname()

  const filteredItems = navItems.filter((item) => item.roles.includes(role))

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold text-sidebar-foreground">SFPP</span>
            <span className="text-xs text-sidebar-muted-foreground">Performance Predictor</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-muted-foreground">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredItems.map((item) => {
                const isActive =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href)
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                      className={cn(
                        isActive && "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      )}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="group-data-[collapsible=icon]:hidden">
          <RoleSwitcher />
        </div>
        <SidebarSeparator className="my-2" />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Logout">
              <Link href="/login" className="text-sidebar-foreground/70 hover:text-sidebar-foreground">
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
