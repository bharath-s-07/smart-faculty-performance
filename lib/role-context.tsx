"use client"

import { createContext, useContext, useMemo, useState, type ReactNode } from "react"
import { useEffect } from "react"
import {
  clearStoredSession,
  getStoredSession,
  setStoredSession,
  type AuthSession,
  type AuthUser,
  type UserRole,
} from "@/lib/auth"

export type Role = UserRole

const guestUser: AuthUser = {
  id: "guest",
  name: "Guest User",
  username: "guest",
  email: "guest@student.in",
  role: "student",
  department: "General",
  status: "inactive",
  belongsToArtsCollege: true,
  avatar: "GU",
}

interface RoleContextValue {
  role: Role
  user: AuthUser
  isAuthenticated: boolean
  isHydrated: boolean
  setSession: (session: AuthSession) => void
  logout: () => void
}

const RoleContext = createContext<RoleContextValue | null>(null)

export function RoleProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<AuthSession | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setSessionState(getStoredSession())
    setIsHydrated(true)
  }, [])

  const value = useMemo<RoleContextValue>(() => {
    const user = session?.user ?? guestUser
    const role = user.role
    const isAuthenticated = Boolean(session?.token)

    return {
      role,
      user,
      isAuthenticated,
      isHydrated,
      setSession: (nextSession) => {
        setStoredSession(nextSession)
        setSessionState(nextSession)
      },
      logout: () => {
        clearStoredSession()
        setSessionState(null)
      },
    }
  }, [isHydrated, session])

  return (
    <RoleContext.Provider value={value}>
      {children}
    </RoleContext.Provider>
  )
}

export function useRole() {
  const ctx = useContext(RoleContext)
  if (!ctx) throw new Error("useRole must be used within a RoleProvider")
  return ctx
}
