"use client"

import { getStoredSession } from "@/lib/auth"

export interface FeedbackItem {
  id: string
  teacher_id: string
  teacher_name: string | null
  student_id: string
  student_email?: string | null
  student_name: string | null
  semester: string
  rating_teaching_clarity: number
  rating_subject_knowledge: number
  rating_communication_skills: number
  rating_student_interaction: number
  rating_punctuality: number
  rating_overall_satisfaction: number
  average_rating: number
  comment: string
  sentiment_type?: "positive" | "neutral" | "negative"
  sentimentType?: "positive" | "neutral" | "negative"
  sentiment_score: number
  sentimentScore?: number
  analysisDate?: string | null
  sentiment_category: "POSITIVE" | "NEUTRAL" | "NEGATIVE"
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

export async function submitFeedback(input: {
  teacher_id: string
  semester: string
  rating_teaching_clarity: number
  rating_subject_knowledge: number
  rating_communication_skills: number
  rating_student_interaction: number
  rating_punctuality: number
  rating_overall_satisfaction: number
  comment: string
}) {
  const response = await fetch(`${getBaseUrl()}/api/feedback`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(input),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to submit feedback")
  return payload.data as FeedbackItem
}

export async function getTeacherFeedback(teacherId: string, page = 1, limit = 10) {
  const response = await fetch(`${getBaseUrl()}/api/feedback/teacher/${teacherId}?page=${page}&limit=${limit}`, {
    headers: authHeaders(),
    cache: "no-store",
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to load teacher feedback")
  return payload.data as { pagination: { page: number; totalPages: number; total: number }; items: FeedbackItem[] }
}

export async function getStudentFeedback(studentId: string, page = 1, limit = 10) {
  const response = await fetch(`${getBaseUrl()}/api/feedback/student/${studentId}?page=${page}&limit=${limit}`, {
    headers: authHeaders(),
    cache: "no-store",
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to load student feedback")
  return payload.data as { pagination: { page: number; totalPages: number; total: number }; items: FeedbackItem[] }
}
