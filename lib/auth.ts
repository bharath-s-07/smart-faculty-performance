"use client"

export type UserRole = "admin" | "faculty" | "student"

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

interface DemoAuthRecord {
  user: AuthUser
  password: string
}

interface BackendLoginResponse {
  data?: {
    accessToken: string
    user: {
      id: string
      name: string
      username?: string
      email: string
      role: "ADMIN" | "STAFF" | "FACULTY" | "STUDENT" | string
      department?: string
      status?: "ACTIVE" | "INACTIVE" | string
      belongsToArtsCollege?: boolean
    }
  }
}

interface BackendRegisterResponse {
  data?: {
    id: string
    name: string
    username?: string
    email: string
    role: "ADMIN" | "STAFF" | "FACULTY" | "STUDENT" | string
    status?: "ACTIVE" | "INACTIVE" | string
  }
}

export interface AuthSession {
  token: string
  user: AuthUser
}

const SESSION_STORAGE_KEY = "sfpp_auth_session"

const ARTS_COLLEGE_DEPARTMENTS = [
  "English",
  "Tamil",
  "History",
  "Commerce",
  "BBA",
  "BCA",
]

const demoAuthRecords: DemoAuthRecord[] = [
  {
    user: {
      id: "u-admin-001",
      name: "Dr. Meenakshi Raman",
      username: "admin",
      email: "admin@artscollege.edu",
      role: "admin",
      department: "Administration",
      status: "active",
      belongsToArtsCollege: true,
      avatar: "MR",
    },
    password: "Admin@123",
  },
  {
    user: {
      id: "u-fac-021",
      name: "Prof. Karthika Devi",
      username: "karthika.devi",
      email: "karthika.devi@artscollege.edu",
      role: "faculty",
      department: "English",
      status: "active",
      belongsToArtsCollege: true,
      avatar: "KD",
    },
    password: "Faculty@123",
  },
  {
    user: {
      id: "u-stu-144",
      name: "Arun Kumar",
      username: "arun.bcom",
      email: "arun.bcom@artscollege.edu",
      role: "student",
      department: "Commerce",
      status: "active",
      belongsToArtsCollege: true,
      avatar: "AK",
    },
    password: "Student@123",
  },
]

function encodeToken(payload: string) {
  if (typeof window !== "undefined" && typeof window.btoa === "function") {
    return window.btoa(payload)
  }
  return Buffer.from(payload, "utf8").toString("base64")
}

function createDemoJwt(user: AuthUser) {
  const header = encodeToken(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  const body = encodeToken(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      email: user.email,
      exp: Date.now() + 1000 * 60 * 60 * 8,
    })
  )
  return `${header}.${body}.demo-signature`
}

function isArtsCollegeUser(user: AuthUser) {
  return (
    user.belongsToArtsCollege &&
    (user.department === "Administration" ||
      ARTS_COLLEGE_DEPARTMENTS.includes(user.department))
  )
}

function normalizeBackendRole(role: string): UserRole {
  const normalized = role.toUpperCase()
  if (normalized === "ADMIN") return "admin"
  if (normalized === "STAFF") return "faculty"
  if (normalized === "FACULTY") return "faculty"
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
    belongsToArtsCollege: user.belongsToArtsCollege ?? true,
    avatar: user.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  }
}

async function authenticateWithBackend(
  identifier: string,
  password: string
): Promise<AuthSession | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

  try {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    })

    if (!response.ok) {
      const payload = (await response.json().catch(() => ({}))) as {
        error?: { message?: string }
      }
      const message = payload.error?.message || "Invalid username/email or password"
      throw new Error(message)
    }

    const payload = (await response.json()) as BackendLoginResponse
    if (!payload.data?.accessToken || !payload.data.user) {
      throw new Error("Invalid login response from server")
    }

    return {
      token: payload.data.accessToken,
      user: toAuthUserFromBackend(payload.data.user),
    }
  } catch (error) {
    if (error instanceof Error) throw error
    return null
  }
}

export async function authenticateCredentials(
  identifier: string,
  password: string
): Promise<AuthSession> {
  const backendSession = await authenticateWithBackend(identifier, password).catch((error) => {
    const message = error instanceof Error ? error.message : ""
    const isCredentialError =
      message.toLowerCase().includes("invalid") ||
      message.toLowerCase().includes("unauthorized") ||
      message.toLowerCase().includes("credentials")

    if (isCredentialError) {
      throw error
    }
    return null
  })

  if (backendSession) return backendSession

  await new Promise((resolve) => setTimeout(resolve, 500))

  const normalizedIdentifier = identifier.trim().toLowerCase()
  const record = demoAuthRecords.find((item) => {
    return (
      item.user.email.toLowerCase() === normalizedIdentifier ||
      item.user.username.toLowerCase() === normalizedIdentifier
    )
  })

  if (!record || record.password !== password) {
    throw new Error("Invalid username/email or password")
  }
  if (record.user.status !== "active") {
    throw new Error("Your account is inactive. Contact the college office.")
  }
  if (!isArtsCollegeUser(record.user)) {
    throw new Error("Access is restricted to arts and science college users.")
  }

  return {
    token: createDemoJwt(record.user),
    user: record.user,
  }
}

export async function registerFacultyAccount(payload: {
  name: string
  email: string
  password: string
}) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      role: "FACULTY",
    }),
  })

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as {
      error?: { message?: string; details?: string[] }
      message?: string
    }
    const detailsMessage =
      payload.error?.details && payload.error.details.length > 0
        ? payload.error.details[0]
        : ""
    throw new Error(
      detailsMessage || payload.error?.message || payload.message || "Unable to create faculty account"
    )
  }

  const parsed = (await response.json()) as BackendRegisterResponse
  if (!parsed.data?.id) {
    throw new Error("Invalid registration response from server")
  }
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
