"use client"

import { Shield, GraduationCap, User } from "lucide-react"
import { useRole } from "@/lib/role-context"

export function RoleSwitcher() {
  const { role } = useRole()
  const Icon = role === "admin" ? Shield : role === "teacher" ? GraduationCap : User
  const label = role.charAt(0).toUpperCase() + role.slice(1)

  return (
    <div className="flex items-center gap-2 rounded-md bg-sidebar-accent px-2 py-1.5 text-sm text-sidebar-accent-foreground">
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </div>
  )
}
