"use client"

import { Shield, GraduationCap, User } from "lucide-react"
import { useRole, type Role } from "@/lib/role-context"
import { cn } from "@/lib/utils"

const roles: { value: Role; label: string; icon: React.ElementType }[] = [
  { value: "admin", label: "Admin", icon: Shield },
  { value: "faculty", label: "Faculty", icon: GraduationCap },
  { value: "student", label: "Student", icon: User },
]

export function RoleSwitcher() {
  const { role, setRole } = useRole()

  return (
    <div className="space-y-1.5">
      <p className="px-2 text-xs font-medium uppercase tracking-wider text-sidebar-muted-foreground">
        Switch Role
      </p>
      <div className="flex flex-col gap-1">
        {roles.map((r) => {
          const Icon = r.icon
          const isActive = role === r.value
          return (
            <button
              key={r.value}
              onClick={() => setRole(r.value)}
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {r.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
