"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  BarChart3,
  MessageSquare,
  FileText,
  Bell,
  FolderOpen,
  CalendarDays,
  Settings,
  UserCog,
  LogOut,
  GraduationCap,
} from "lucide-react"
import { useRole } from "@/lib/role-context"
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
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "teacher"] },
  { href: "/dashboard/user-management", label: "User Management", icon: UserCog, roles: ["admin"] },
  { href: "/dashboard/faculty-performance", label: "Faculty Performance", icon: BarChart3, roles: ["admin", "teacher"] },
  { href: "/dashboard/feedback", label: "Feedback", icon: MessageSquare, roles: ["admin", "teacher", "student"] },
  { href: "/dashboard/reports", label: "Reports", icon: FileText, roles: ["admin"] },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, roles: ["admin"] },
  { href: "/dashboard/documents", label: "Documents", icon: FolderOpen, roles: ["admin"] },
  { href: "/dashboard/academic-events", label: "Academic Events", icon: CalendarDays, roles: ["admin"] },
  { href: "/dashboard/settings", label: "Settings", icon: Settings, roles: ["admin"] },
]

export function AppSidebar() {
  const { role, logout } = useRole()
  const router = useRouter()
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
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Logout"
              className="text-sidebar-foreground/70 hover:text-sidebar-foreground"
              onClick={() => {
                logout()
                router.push("/login")
              }}
            >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
