"use client"

import { getStoredSession } from "@/lib/auth"

export type AccountRole = "ADMIN" | "TEACHER" | "STUDENT"
export type AccountStatus = "ACTIVE" | "INACTIVE"

export interface ManagedUserAccount {
  id: string
  name: string
  username: string
  email: string
  role: AccountRole
  department: string | null
  group: "ARTS" | "SCIENCE" | null
  status: AccountStatus
  createdBy: string | null
  createdAt: string
  updatedAt: string
}

interface ApiErrorPayload {
  error?: {
    message?: string
    details?: string[]
  }
}

interface CreateUserPayload {
  name: string
  email: string
  role: AccountRole
  department?: string
  group?: "ARTS" | "SCIENCE"
  password: string
}

interface UpdateUserPayload {
  name?: string
  email?: string
  role?: AccountRole
  department?: string
  group?: "ARTS" | "SCIENCE"
  password?: string
  status?: AccountStatus
}

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
}

function getToken() {
  const session = getStoredSession()
  if (!session?.token) {
    throw new Error("Your session has expired. Please sign in again.")
  }
  return session.token
}

async function parseError(response: Response) {
  const payload = (await response.json().catch(() => ({}))) as ApiErrorPayload
  const details = payload.error?.details?.[0]
  throw new Error(details || payload.error?.message || "Request failed")
}

export async function listManagedUsers() {
  const response = await fetch(`${getBaseUrl()}/api/accounts/users`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (!response.ok) {
    await parseError(response)
  }
  const payload = (await response.json()) as { data: ManagedUserAccount[] }
  return payload.data ?? []
}

export async function createManagedUser(input: CreateUserPayload) {
  const response = await fetch(`${getBaseUrl()}/api/accounts/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    await parseError(response)
  }
  const payload = (await response.json()) as { data: { users: ManagedUserAccount[] } }
  return payload.data.users
}

export async function updateManagedUser(userId: string, input: UpdateUserPayload) {
  const response = await fetch(`${getBaseUrl()}/api/accounts/users/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    await parseError(response)
  }
  const payload = (await response.json()) as { data: { users: ManagedUserAccount[] } }
  return payload.data.users
}

export async function deleteManagedUser(userId: string) {
  const response = await fetch(`${getBaseUrl()}/api/accounts/users/${userId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (!response.ok) {
    await parseError(response)
  }
  const payload = (await response.json()) as { data: { users: ManagedUserAccount[] } }
  return payload.data.users
}
