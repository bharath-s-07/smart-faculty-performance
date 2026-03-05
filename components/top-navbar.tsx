"use client"

import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { Bell } from "lucide-react"
import { useRole } from "@/lib/role-context"
import { notifications } from "@/lib/mock-data"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/user-management": "User Management",
  "/dashboard/faculty-performance": "Faculty Performance",
  "/dashboard/feedback": "Feedback",
  "/dashboard/reports": "Reports",
  "/dashboard/notifications": "Notifications",
  "/dashboard/documents": "Documents",
  "/dashboard/academic-events": "Academic Events",
  "/dashboard/settings": "Settings",
}

export function TopNavbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, logout } = useRole()
  const unreadCount = notifications.filter((n) => !n.read).length
  const pageTitle = pageTitles[pathname] || "Dashboard"

  return (
    <header className="flex h-14 items-center gap-3 border-b bg-card px-4">
      <SidebarTrigger className="-ml-1 text-muted-foreground" />
      <Separator orientation="vertical" className="h-5" />

      <div className="flex flex-1 items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">{pageTitle}</h1>

        <div className="flex items-center gap-2">
          {/* Notification bell */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5 text-muted-foreground" />
                {unreadCount > 0 && (
                  <Badge className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs">
                    {unreadCount}
                  </Badge>
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <div className="border-b p-3">
                <h3 className="font-semibold text-foreground">Notifications</h3>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.slice(0, 5).map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-3 border-b p-3 last:border-b-0"
                  >
                    <div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-primary"}`} />
                    <div className="min-w-0">
                      <p className={`text-sm ${n.read ? "text-muted-foreground" : "font-medium text-foreground"}`}>
                        {n.title}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{n.description}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground/70">{n.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t p-2">
                <Link
                  href="/dashboard/notifications"
                  className="block text-center text-sm font-medium text-primary hover:underline"
                >
                  View All Notifications
                </Link>
              </div>
            </PopoverContent>
          </Popover>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 px-2">
                <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                    {user.avatar}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden flex-col items-start md:flex">
                  <span className="text-sm font-medium text-foreground">{user.name}</span>
                  <span className="text-xs capitalize text-muted-foreground">{user.role}</span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{user.name}</span>
                  <span className="text-xs text-muted-foreground">{user.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {user.role === "admin" && (
                <>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/settings">Settings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem
                onClick={() => {
                  logout()
                  router.push("/login")
                }}
              >
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
