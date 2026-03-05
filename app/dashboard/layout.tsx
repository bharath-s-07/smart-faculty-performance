"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { RoleProvider, useRole } from "@/lib/role-context"
import { AppSidebar } from "@/components/app-sidebar"
import { TopNavbar } from "@/components/top-navbar"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RoleProvider>
      <AuthGuard>
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <TopNavbar />
            <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
          </SidebarInset>
        </SidebarProvider>
      </AuthGuard>
      <Toaster />
    </RoleProvider>
  )
}

function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isAuthenticated, isHydrated, role } = useRole()

  useEffect(() => {
    if (!isHydrated) return

    if (!isAuthenticated) {
      router.replace("/login")
      return
    }

    const allowedForStudent = ["/dashboard", "/dashboard/feedback"]
    if (role === "student" && !allowedForStudent.includes(pathname)) {
      router.replace("/dashboard")
      return
    }

    const allowedForTeacher = ["/dashboard", "/dashboard/faculty-performance", "/dashboard/feedback"]
    if (role === "teacher" && !allowedForTeacher.includes(pathname)) {
      router.replace("/dashboard")
    }
  }, [isAuthenticated, isHydrated, pathname, role, router])

  if (!isHydrated || !isAuthenticated) return null
  return <>{children}</>
}
