"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type Role = "admin" | "faculty" | "student"

export interface UserInfo {
  name: string
  email: string
  role: Role
  department: string
  avatar: string
}

const users: Record<Role, UserInfo> = {
  admin: {
    name: "Dr. Rajesh Kumar",
    email: "admin@sfpp.edu",
    role: "admin",
    department: "Administration",
    avatar: "RK",
  },
  faculty: {
    name: "Dr. Priya Sharma",
    email: "priya.sharma@sfpp.edu",
    role: "faculty",
    department: "Computer Science",
    avatar: "PS",
  },
  student: {
    name: "Ankit Verma",
    email: "ankit.verma@sfpp.edu",
    role: "student",
    department: "Computer Science",
    avatar: "AV",
  },
}

interface RoleContextValue {
  role: Role
  setRole: (role: Role) => void
  user: UserInfo
}

const RoleContext = createContext<RoleContextValue | null>(null)

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("admin")

  return (
    <RoleContext.Provider value={{ role, setRole, user: users[role] }}>
      {children}
    </RoleContext.Provider>
  )
}

export function useRole() {
  const ctx = useContext(RoleContext)
  if (!ctx) throw new Error("useRole must be used within a RoleProvider")
  return ctx
}
