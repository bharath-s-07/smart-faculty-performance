"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AdminUserManager } from "@/components/admin-user-manager"
import { useRole } from "@/lib/role-context"

export default function UserManagementPage() {
  const router = useRouter()
  const { role } = useRole()

  useEffect(() => {
    if (role !== "admin") {
      router.replace("/dashboard")
    }
  }, [role, router])

  if (role !== "admin") return null
  return <AdminUserManager />
}
