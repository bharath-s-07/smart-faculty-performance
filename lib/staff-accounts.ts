"use client"

import { getStoredSession } from "@/lib/auth"

export type StaffStatus = "ACTIVE" | "INACTIVE"

export interface StaffAccount {
  id: string
  name: string
  username: string
  email: string
  role: "STAFF"
  status: StaffStatus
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

interface CreateStaffPayload {
  name: string
  password: string
}

interface UpdateStaffPayload {
  name?: string
  password?: string
  status?: StaffStatus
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

export async function listStaffAccounts() {
  const response = await fetch(`${getBaseUrl()}/api/accounts/staff`, {
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  })

  if (!response.ok) {
    await parseError(response)
  }

  const payload = (await response.json()) as { data: StaffAccount[] }
  return payload.data ?? []
}

export async function createStaffAccount(input: CreateStaffPayload) {
  const response = await fetch(`${getBaseUrl()}/api/accounts/staff`, {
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

  const payload = (await response.json()) as { data: { staffList: StaffAccount[] } }
  return payload.data.staffList
}

export async function updateStaffAccount(staffId: string, input: UpdateStaffPayload) {
  const response = await fetch(`${getBaseUrl()}/api/accounts/staff/${staffId}`, {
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

  const payload = (await response.json()) as { data: { staffList: StaffAccount[] } }
  return payload.data.staffList
}

export async function deleteStaffAccount(staffId: string) {
  const response = await fetch(`${getBaseUrl()}/api/accounts/staff/${staffId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  })

  if (!response.ok) {
    await parseError(response)
  }

  const payload = (await response.json()) as { data: { staffList: StaffAccount[] } }
  return payload.data.staffList
}
