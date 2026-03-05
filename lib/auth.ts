"use client"

export type UserRole = "admin" | "teacher" | "student"

export interface AuthUser {
  id: string
  name: string
  username: string
  email: string
  role: UserRole
  department: string
  status: "active" | "inactive"
  belongsToArtsCollege: boolean
  avatar: string
}

interface BackendLoginResponse {
  data?: {
    accessToken: string
    redirectTo?: string
    user: {
      id: string
      name: string
      username?: string
      email: string
      role: "ADMIN" | "TEACHER" | "STUDENT" | string
      department?: string
      status?: "ACTIVE" | "INACTIVE" | string
    }
  }
}

export interface AuthSession {
  token: string
  user: AuthUser
}

const SESSION_STORAGE_KEY = "sfpp_auth_session"

function normalizeBackendRole(role: string): UserRole {
  const normalized = role.toUpperCase()
  if (normalized === "ADMIN") return "admin"
  if (normalized === "TEACHER") return "teacher"
  return "student"
}

function toAuthUserFromBackend(user: NonNullable<BackendLoginResponse["data"]>["user"]): AuthUser {
  const usernameFromEmail = user.email.split("@")[0]
  return {
    id: user.id,
    name: user.name,
    username: user.username ?? usernameFromEmail,
    email: user.email,
    role: normalizeBackendRole(user.role),
    department: user.department ?? "General",
    status: user.status?.toLowerCase() === "inactive" ? "inactive" : "active",
    belongsToArtsCollege: true,
    avatar: user.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  }
}

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
}

async function authenticateWithBackend(email: string, password: string): Promise<AuthSession> {
  const response = await fetch(`${getBaseUrl()}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as {
      error?: { message?: string }
    }
    throw new Error(payload.error?.message || "Invalid email or password")
  }

  const payload = (await response.json()) as BackendLoginResponse
  if (!payload.data?.accessToken || !payload.data.user) {
    throw new Error("Invalid login response from server")
  }

  return {
    token: payload.data.accessToken,
    user: toAuthUserFromBackend(payload.data.user),
  }
}

export async function authenticateCredentials(email: string, password: string): Promise<AuthSession> {
  return authenticateWithBackend(email, password)
}

export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null
  const raw = window.localStorage.getItem(SESSION_STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as AuthSession
  } catch {
    window.localStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }
}

export function setStoredSession(session: AuthSession) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function clearStoredSession() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(SESSION_STORAGE_KEY)
}
