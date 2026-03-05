"use client"

import { getStoredSession } from "@/lib/auth"

export interface TeacherPerformanceResponse {
  teacher: {
    id: string
    name: string
    department: string
    designation: string
    joining_date: string
    experience: string
    status: "ACTIVE" | "NEEDS_IMPROVEMENT"
    is_active: boolean
  }
  kpis: {
    overallPerformancePercent: number
    totalFeedbackCount: number
    averageRating: number
    averageSentimentScore: number
    predictedPerformancePercent: number
  }
  trend: {
    currentSemester: string | null
    previousSemester: string | null
    percentageChange: number
  }
  sentiment: {
    positivePercent: number
    neutralPercent: number
    negativePercent: number
    distribution: Array<{ name: string; value: number }>
  }
  prediction: {
    predictedPerformancePercent: number
    trend: "Improving" | "Declining" | "Stable"
  }
  teachingAverages: {
    subjectKnowledge: number
    communicationSkills: number
    teachingMethod: number
    studentInteraction: number
    doubtClarification: number
    classEngagement: number
  }
  improvementSuggestions: string[]
  keywordHighlights: Array<{ keyword: string; count: number }>
  feedback: Array<{
    id: string
    semester: string
    comment: string
    created_at: string
    rating_teaching_clarity: number
    rating_subject_knowledge: number
    rating_communication_skills: number
    rating_student_interaction: number
    rating_punctuality: number
    rating_overall_satisfaction: number
    average_rating: number
    sentiment_type: "positive" | "neutral" | "negative"
    sentiment_score: number
    sentiment_category: "POSITIVE" | "NEUTRAL" | "NEGATIVE"
  }>
}

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
}

export async function getTeacherPerformance(teacherId: string) {
  const session = getStoredSession()
  const response = await fetch(`${getBaseUrl()}/api/performance/teacher/${teacherId}`, {
    headers: {
      Authorization: `Bearer ${session?.token || ""}`,
    },
    cache: "no-store",
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload?.error?.message || "Failed to load performance data")
  return payload.data as TeacherPerformanceResponse
}
