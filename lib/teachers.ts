"use client"

import { getStoredSession } from "@/lib/auth"

export interface TeacherRecord {
  id: string
  userId: string
  name: string
  email: string
  department: string
  designation: string
  joining_date: string
  is_active: boolean
  created_at: string
}

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
}

function authHeaders() {
  const session = getStoredSession()
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session?.token || ""}`,
  }
}

export async function listTeachers() {
  const response = await fetch(`${getBaseUrl()}/api/teachers`, {
    headers: authHeaders(),
    cache: "no-store",
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to load teachers")
  return (payload.data || []) as TeacherRecord[]
}

export async function getMyTeacherProfile() {
  const response = await fetch(`${getBaseUrl()}/api/teachers/me`, {
    headers: authHeaders(),
    cache: "no-store",
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to load teacher profile")
  return payload.data as TeacherRecord
}

export async function addTeacher(input: {
  name: string
  email: string
  department: string
  designation: string
  joining_date: string
  password?: string
}) {
  const response = await fetch(`${getBaseUrl()}/api/teachers`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(input),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to add teacher")
  return payload.data as TeacherRecord
}

export async function updateTeacher(teacherId: string, input: Partial<TeacherRecord>) {
  const response = await fetch(`${getBaseUrl()}/api/teachers/${teacherId}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(input),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to update teacher")
  return payload.data as TeacherRecord
}
