"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useRole } from "@/lib/role-context"
import { addTeacher, getMyTeacherProfile, listTeachers, type TeacherRecord, updateTeacher } from "@/lib/teachers"
import { getTeacherPerformance, type TeacherPerformanceResponse } from "@/lib/performance"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { toast } from "sonner"
import { UserRoundPlus, MessageSquareWarning } from "lucide-react"
import { COLLEGE_DEPARTMENTS } from "@/lib/departments"

const CHART_COLORS = ["#16a34a", "#f59e0b", "#ef4444"]

type TeacherFormState = {
  name: string
  email: string
  department: string
  designation: string
  joining_date: string
}

const initialForm: TeacherFormState = {
  name: "",
  email: "",
  department: "",
  designation: "",
  joining_date: "",
}

export default function FacultyPerformancePage() {
  const router = useRouter()
  const { role, user } = useRole()
  const [teachers, setTeachers] = useState<TeacherRecord[]>([])
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("")
  const [performance, setPerformance] = useState<TeacherPerformanceResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [teacherDialogOpen, setTeacherDialogOpen] = useState(false)
  const [teacherForm, setTeacherForm] = useState<TeacherFormState>(initialForm)
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null)
  const [feedbackPage, setFeedbackPage] = useState(1)

  const selectedTeacher = useMemo(
    () => teachers.find((item) => item.id === selectedTeacherId) || null,
    [teachers, selectedTeacherId]
  )

  useEffect(() => {
    if (role === "student") {
      router.replace("/dashboard/feedback")
      return
    }
    void loadTeachers()
  }, [role, router])

  useEffect(() => {
    if (!selectedTeacherId) return
    setFeedbackPage(1)
    void loadPerformance(selectedTeacherId)
  }, [selectedTeacherId])

  async function loadTeachers() {
    try {
      setLoading(true)

      if (role === "teacher") {
        const ownTeacher = await getMyTeacherProfile()
        setTeachers([ownTeacher])
        setSelectedTeacherId(ownTeacher.id)
        return
      }

      const rows = await listTeachers()
      setTeachers(rows)

      if (rows.length === 0) {
        setSelectedTeacherId("")
        setPerformance(null)
        return
      }

      setSelectedTeacherId((prev) => prev || rows[0].id)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load teachers"
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  async function loadPerformance(teacherId: string) {
    try {
      setLoading(true)
      const data = await getTeacherPerformance(teacherId)
      setPerformance(data)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load performance"
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSaveTeacher() {
    try {
      if (!teacherForm.name || !teacherForm.email || !teacherForm.department || !teacherForm.designation || !teacherForm.joining_date) {
        toast.error("Fill all teacher details")
        return
      }

      if (editingTeacherId) {
        await updateTeacher(editingTeacherId, teacherForm)
        toast.success("Teacher updated")
      } else {
        await addTeacher(teacherForm)
        toast.success("Teacher added")
      }

      setTeacherDialogOpen(false)
      setTeacherForm(initialForm)
      setEditingTeacherId(null)
      await loadTeachers()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save teacher"
      toast.error(message)
    }
  }

  async function handleDeactivateTeacher() {
    if (!selectedTeacher) return
    try {
      await updateTeacher(selectedTeacher.id, { is_active: false })
      toast.success("Teacher deactivated")
      await loadTeachers()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to deactivate teacher"
      toast.error(message)
    }
  }

  if (loading && !performance && teachers.length === 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    )
  }

  if (teachers.length === 0) {
    return (
      <div className="min-h-[70vh] grid place-items-center">
        <Card className="w-full max-w-xl rounded-2xl shadow-sm">
          <CardContent className="py-16 text-center space-y-4">
            <div className="mx-auto h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center">
              <MessageSquareWarning className="h-7 w-7 text-slate-500" />
            </div>
            <h2 className="text-2xl font-semibold">No teachers added yet</h2>
            <p className="text-slate-500">Add your first teacher to unlock performance analytics.</p>
            {role === "admin" && (
              <Button onClick={() => setTeacherDialogOpen(true)}>
                <UserRoundPlus className="mr-2 h-4 w-4" />
                Add Teacher
              </Button>
            )}
          </CardContent>
        </Card>
        <TeacherDialog
          open={teacherDialogOpen}
          onOpenChange={setTeacherDialogOpen}
          form={teacherForm}
          setForm={setTeacherForm}
          onSave={handleSaveTeacher}
          isEdit={false}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6 bg-slate-50/60 p-1">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Faculty Performance</h1>
          <p className="text-slate-500">Track performance based on verified student feedback</p>
        </div>
        <div className="flex gap-2">
          {role === "admin" && (
            <>
              <Select value={selectedTeacherId} onValueChange={setSelectedTeacherId}>
                <SelectTrigger className="w-72 rounded-xl bg-white">
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} - {item.department}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => {
                setEditingTeacherId(null)
                setTeacherForm(initialForm)
                setTeacherDialogOpen(true)
              }}>
                Add Teacher
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (!selectedTeacher) return
                  setEditingTeacherId(selectedTeacher.id)
                  setTeacherForm({
                    name: selectedTeacher.name,
                    email: selectedTeacher.email,
                    department: selectedTeacher.department,
                    designation: selectedTeacher.designation,
                    joining_date: selectedTeacher.joining_date.slice(0, 10),
                  })
                  setTeacherDialogOpen(true)
                }}
              >
                Edit
              </Button>
              <Button variant="destructive" onClick={handleDeactivateTeacher}>
                Deactivate
              </Button>
            </>
          )}
        </div>
      </header>

      {loading || !performance ? (
        <div className="space-y-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <>
          {/** Backward-compatible fallbacks when older API payloads omit new prediction fields */}
          {(() => {
            const predictedPerformancePercent =
              performance.prediction?.predictedPerformancePercent ??
              performance.kpis.predictedPerformancePercent ??
              0
            const predictionTrend = performance.prediction?.trend ?? "Stable"
            return (
              <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <KpiCard label="Overall Performance %" value={`${performance.kpis.overallPerformancePercent}%`} />
            <KpiCard label="Total Feedback Count" value={String(performance.kpis.totalFeedbackCount)} />
            <KpiCard label="Average Rating" value={`${performance.kpis.averageRating} / 5`} />
            <KpiCard label="Sentiment Score" value={String(performance.kpis.averageSentimentScore)} />
            <KpiCard label="Predicted Performance %" value={`${predictedPerformancePercent}%`} />
          </section>

          <section className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2 rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Teacher Profile</CardTitle>
                <CardDescription>Performance profile from student feedback only</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold">{performance.teacher.name}</p>
                    <p className="text-sm text-slate-500">{performance.teacher.designation}</p>
                  </div>
                  <Badge variant={performance.teacher.status === "ACTIVE" ? "default" : "destructive"}>
                    {performance.teacher.status === "ACTIVE" ? "Active" : "Needs Improvement"}
                  </Badge>
                </div>
                <p className="text-sm text-slate-600">Department: {performance.teacher.department}</p>
                <p className="text-sm text-slate-600">Experience: {performance.teacher.experience}</p>
                <p className="text-sm text-slate-600">
                  Trend ({performance.trend.previousSemester || "N/A"} to {performance.trend.currentSemester || "N/A"}):{" "}
                  <span className={performance.trend.percentageChange >= 0 ? "text-emerald-600" : "text-rose-600"}>
                    {performance.trend.percentageChange >= 0 ? "+" : ""}
                    {performance.trend.percentageChange}%
                  </span>
                </p>
              </CardContent>
            </Card>
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Sentiment Distribution</CardTitle>
                <CardDescription>Positive / Neutral / Negative</CardDescription>
              </CardHeader>
              <CardContent className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={performance.sentiment.distribution} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80}>
                      {performance.sentiment.distribution.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </section>

          <Tabs defaultValue="teaching" className="space-y-4">
            <TabsList className="bg-white rounded-xl">
              <TabsTrigger value="teaching">Teaching Performance</TabsTrigger>
              <TabsTrigger value="feedback">Student Feedback</TabsTrigger>
              <TabsTrigger value="sentiment">Sentiment Insights</TabsTrigger>
            </TabsList>

            <TabsContent value="teaching">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>Teaching Performance</CardTitle>
                  <CardDescription>Average ratings per capability</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    <Metric label="Teaching Clarity" value={averageBy(performance.feedback, "rating_teaching_clarity")} />
                    <Metric label="Subject Knowledge" value={averageBy(performance.feedback, "rating_subject_knowledge")} />
                    <Metric label="Communication Skills" value={averageBy(performance.feedback, "rating_communication_skills")} />
                    <Metric label="Student Interaction" value={averageBy(performance.feedback, "rating_student_interaction")} />
                    <Metric label="Punctuality" value={averageBy(performance.feedback, "rating_punctuality")} />
                    <Metric label="Overall Satisfaction" value={averageBy(performance.feedback, "rating_overall_satisfaction")} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="feedback">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>Student Feedback</CardTitle>
                  <CardDescription>Comments and ratings</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Semester</TableHead>
                        <TableHead>Avg Rating</TableHead>
                        <TableHead>Comment</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginate(performance.feedback, feedbackPage, 8).map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{new Date(row.created_at).toLocaleDateString()}</TableCell>
                          <TableCell>{row.semester}</TableCell>
                          <TableCell>{row.average_rating}</TableCell>
                          <TableCell className="max-w-xl text-slate-600">{row.comment || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <div className="mt-4 flex justify-end gap-2">
                    <Button variant="outline" disabled={feedbackPage === 1} onClick={() => setFeedbackPage((p) => p - 1)}>Prev</Button>
                    <Button
                      variant="outline"
                      disabled={feedbackPage * 8 >= performance.feedback.length}
                      onClick={() => setFeedbackPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sentiment">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>Sentiment Insights</CardTitle>
                  <CardDescription>Distribution, keyword highlights, AI suggestions, and prediction</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Positive: {performance.sentiment.positivePercent}%</Badge>
                    <Badge variant="secondary">Neutral: {performance.sentiment.neutralPercent}%</Badge>
                    <Badge variant="secondary">Negative: {performance.sentiment.negativePercent}%</Badge>
                    <Badge variant="secondary">Predicted: {predictedPerformancePercent}%</Badge>
                    <Badge variant="outline">Trend: {predictionTrend}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {performance.keywordHighlights.length === 0 ? (
                      <p className="text-sm text-slate-500">No keyword highlights yet.</p>
                    ) : (
                      performance.keywordHighlights.map((item) => (
                        <Badge key={item.keyword} variant="outline">
                          {item.keyword} ({item.count})
                        </Badge>
                      ))
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-slate-700">AI Teaching Improvement Suggestions</p>
                    {performance.improvementSuggestions.length === 0 ? (
                      <p className="text-sm text-slate-500">No immediate improvements suggested. Keep up the strong teaching quality.</p>
                    ) : (
                      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                        {performance.improvementSuggestions.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
              </>
            )
          })()}
        </>
      )}

      <TeacherDialog
        open={teacherDialogOpen}
        onOpenChange={setTeacherDialogOpen}
        form={teacherForm}
        setForm={setTeacherForm}
        onSave={handleSaveTeacher}
        isEdit={Boolean(editingTeacherId)}
      />
    </div>
  )
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="rounded-2xl shadow-sm bg-white">
      <CardContent className="pt-6">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-semibold mt-1">{value}</p>
      </CardContent>
    </Card>
  )
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-xl font-semibold">{value} / 5</p>
    </div>
  )
}

function averageBy<T extends Record<string, unknown>>(rows: T[], key: keyof T) {
  if (rows.length === 0) return 0
  const total = rows.reduce((sum, row) => sum + Number(row[key] || 0), 0)
  return Number((total / rows.length).toFixed(2))
}

function paginate<T>(rows: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize
  return rows.slice(start, start + pageSize)
}

function TeacherDialog({
  open,
  onOpenChange,
  form,
  setForm,
  onSave,
  isEdit,
}: {
  open: boolean
  onOpenChange: (value: boolean) => void
  form: TeacherFormState
  setForm: (value: TeacherFormState) => void
  onSave: () => void
  isEdit: boolean
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <span />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Teacher" : "Add Teacher"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Name">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Email (@teacher.in)">
            <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={isEdit} />
          </Field>
          <Field label="Department">
            <Select value={form.department} onValueChange={(value) => setForm({ ...form, department: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent>
                {COLLEGE_DEPARTMENTS.map((department) => (
                  <SelectItem key={department} value={department}>
                    {department}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Designation">
            <Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          </Field>
          <Field label="Joining Date">
            <Input type="date" value={form.joining_date} onChange={(e) => setForm({ ...form, joining_date: e.target.value })} />
          </Field>
          <Button onClick={onSave} className="w-full">
            {isEdit ? "Save Changes" : "Add Teacher"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  )
}
