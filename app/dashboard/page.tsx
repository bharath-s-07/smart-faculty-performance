"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useRole } from "@/lib/role-context"
import { getMyTeacherProfile } from "@/lib/teachers"
import { getStudentFeedback, getTeacherFeedback, type FeedbackItem } from "@/lib/feedback"
import { getTeacherPerformance } from "@/lib/performance"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

type AdminMetrics = {
  totalUsers: number
  totalAdmins: number
  totalNormalUsers: number
}

export default function DashboardPage() {
  const router = useRouter()
  const { role, user } = useRole()
  const [loading, setLoading] = useState(true)
  const [adminMetrics, setAdminMetrics] = useState<AdminMetrics | null>(null)
  const [studentFeedback, setStudentFeedback] = useState<
    Array<{ id: string; teacher_name: string | null; created_at: string; semester: string }>
  >([])
  const [teacherStats, setTeacherStats] = useState<{
    overall: number
    feedbackCount: number
    avgRating: number
  } | null>(null)
  const [teacherRecentFeedback, setTeacherRecentFeedback] = useState<FeedbackItem[]>([])

  useEffect(() => {
    if (role === "student") {
      router.replace("/dashboard/feedback")
      return
    }
    void loadDashboard()
  }, [role, user.id, router])

  async function loadDashboard() {
    try {
      setLoading(true)

      if (role === "teacher") {
        const ownTeacher = await getMyTeacherProfile()
        const [perf, feedback] = await Promise.all([
          getTeacherPerformance(ownTeacher.id),
          getTeacherFeedback(ownTeacher.id, 1, 100),
        ])

        const averageRating = feedback.items.length
          ? Number(
              (
                feedback.items.reduce((sum, item) => sum + item.average_rating, 0) /
                feedback.items.length
              ).toFixed(2)
            )
          : 0

        setTeacherStats({
          overall: perf.kpis.overallPerformancePercent,
          feedbackCount: perf.kpis.totalFeedbackCount,
          avgRating: averageRating,
        })
        setTeacherRecentFeedback(feedback.items.slice(0, 8))
      }

      if (role === "admin") {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"
        const raw = localStorage.getItem("sfpp_auth_session")
        const token = raw ? JSON.parse(raw)?.token : ""
        const response = await fetch(`${baseUrl}/api/admin/dashboard`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const payload = await response.json().catch(() => ({}))
        if (response.ok) {
          setAdminMetrics(payload.data?.metrics || null)
        }
      }

      if (role === "student") {
        const payload = await getStudentFeedback(user.id, 1, 20)
        setStudentFeedback(payload.items)
      }
    } finally {
      setLoading(false)
    }
  }

  const teacherSentiment = useMemo(() => {
    const dist = { positive: 0, neutral: 0, negative: 0 }
    for (const row of teacherRecentFeedback) {
      if (row.sentiment_category === "POSITIVE") dist.positive += 1
      if (row.sentiment_category === "NEUTRAL") dist.neutral += 1
      if (row.sentiment_category === "NEGATIVE") dist.negative += 1
    }
    return dist
  }, [teacherRecentFeedback])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Welcome, {user.name}</h2>
        <p className="text-slate-500">
          Role: <span className="capitalize font-medium">{role}</span>
        </p>
      </div>

      {loading && <p className="text-sm text-slate-500">Loading dashboard...</p>}

      {role === "admin" && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Stat title="Total Users" value={String(adminMetrics?.totalUsers || 0)} />
            <Stat title="Admins" value={String(adminMetrics?.totalAdmins || 0)} />
            <Stat title="Teachers + Students" value={String(adminMetrics?.totalNormalUsers || 0)} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Account Management</CardTitle>
              <CardDescription>Create, edit, delete, and monitor all user accounts.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/dashboard/user-management">Open User Management</Link>
              </Button>
            </CardContent>
          </Card>
        </>
      )}

      {role === "teacher" && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <Stat title="Overall Performance" value={`${teacherStats?.overall || 0}%`} />
            <Stat title="Total Feedback Count" value={String(teacherStats?.feedbackCount || 0)} />
            <Stat title="Average Rating" value={`${teacherStats?.avgRating || 0} / 5`} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Student Feedback</CardTitle>
              <CardDescription>
                Live feedback submitted by students for your courses.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">Positive: {teacherSentiment.positive}</Badge>
                <Badge variant="secondary">Neutral: {teacherSentiment.neutral}</Badge>
                <Badge variant="secondary">Negative: {teacherSentiment.negative}</Badge>
              </div>

              {teacherRecentFeedback.length === 0 && (
                <p className="text-sm text-slate-500">No feedback received yet.</p>
              )}
              {teacherRecentFeedback.map((item) => (
                <div key={item.id} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{item.student_id}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{item.average_rating} / 5</Badge>
                      <Badge
                        variant={
                          item.sentiment_category === "POSITIVE"
                            ? "default"
                            : item.sentiment_category === "NEGATIVE"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {item.sentiment_category}
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{item.comment || "-"}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.semester} • {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}

      {role === "student" && (
        <Card>
          <CardHeader>
            <CardTitle>Your Submitted Feedback</CardTitle>
            <CardDescription>Track status and submission dates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild>
              <Link href="/dashboard/feedback">Go to Feedback</Link>
            </Button>
            {studentFeedback.length === 0 && (
              <p className="text-sm text-slate-500">No feedback submitted yet.</p>
            )}
            {studentFeedback.map((item) => (
              <div key={item.id} className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{item.teacher_name || "Teacher"}</p>
                  <Badge variant="secondary">Submitted</Badge>
                </div>
                <p className="text-sm text-slate-500">
                  {item.semester} • {new Date(item.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{title}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  )
}
