"use client"

import { useEffect, useMemo, useState } from "react"
import { useRole } from "@/lib/role-context"
import { listTeachers, type TeacherRecord } from "@/lib/teachers"
import { getStudentFeedback, getTeacherFeedback, submitFeedback, type FeedbackItem } from "@/lib/feedback"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

export default function FeedbackPage() {
  const { role, user } = useRole()
  const [teachers, setTeachers] = useState<TeacherRecord[]>([])
  const [studentFeedback, setStudentFeedback] = useState<FeedbackItem[]>([])
  const [teacherFeedback, setTeacherFeedback] = useState<FeedbackItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void bootstrap()
  }, [role, user.id, user.email])

  async function bootstrap() {
    try {
      setLoading(true)
      const teacherRows = await listTeachers()
      setTeachers(teacherRows)

      if (role === "student") {
        const feedback = await getStudentFeedback(user.id, 1, 100)
        setStudentFeedback(feedback.items)
      }
      if (role === "teacher") {
        const ownTeacher = teacherRows.find((item) => item.email.toLowerCase() === user.email.toLowerCase())
        if (ownTeacher) {
          const feedback = await getTeacherFeedback(ownTeacher.id, 1, 100)
          setTeacherFeedback(feedback.items)
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load feedback"
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Feedback</h2>
        <p className="text-slate-500">
          {role === "student"
            ? "Available Teachers and My Submitted Feedback"
            : role === "teacher"
              ? "View feedback submitted by students"
              : "Feedback overview"}
        </p>
      </div>

      {loading && <p className="text-sm text-slate-500">Loading feedback...</p>}

      {role === "student" && (
        <StudentFeedbackPanel teachers={teachers} submitted={studentFeedback} onSubmitted={bootstrap} />
      )}
      {role === "teacher" && <TeacherFeedbackPanel rows={teacherFeedback} />}
      {role === "admin" && <AdminFeedbackPanel teachers={teachers} />}
    </div>
  )
}

function StudentFeedbackPanel({
  teachers,
  submitted,
  onSubmitted,
}: {
  teachers: TeacherRecord[]
  submitted: FeedbackItem[]
  onSubmitted: () => Promise<void>
}) {
  const [teacherId, setTeacherId] = useState("")
  const [semester, setSemester] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-S${now.getMonth() < 6 ? "1" : "2"}`
  })
  const [ratingTeachingClarity, setRatingTeachingClarity] = useState("5")
  const [ratingSubjectKnowledge, setRatingSubjectKnowledge] = useState("5")
  const [ratingCommunicationSkills, setRatingCommunicationSkills] = useState("5")
  const [ratingStudentInteraction, setRatingStudentInteraction] = useState("5")
  const [ratingPunctuality, setRatingPunctuality] = useState("5")
  const [ratingOverallSatisfaction, setRatingOverallSatisfaction] = useState("5")
  const [comment, setComment] = useState("")

  const activeTeachers = teachers.filter((teacher) => teacher.is_active)
  const selectedTeacher = activeTeachers.find((teacher) => teacher.id === teacherId) || null

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!teacherId) {
      toast.error("Please select a teacher")
      return
    }
    if (!semester.trim()) {
      toast.error("Evaluation period is required")
      return
    }
    try {
      await submitFeedback({
        teacher_id: teacherId,
        semester: semester.trim(),
        rating_teaching_clarity: Number(ratingTeachingClarity),
        rating_subject_knowledge: Number(ratingSubjectKnowledge),
        rating_communication_skills: Number(ratingCommunicationSkills),
        rating_student_interaction: Number(ratingStudentInteraction),
        rating_punctuality: Number(ratingPunctuality),
        rating_overall_satisfaction: Number(ratingOverallSatisfaction),
        comment,
      })
      toast.success("Feedback submitted successfully")
      setComment("")
      await onSubmitted()
    } catch (error) {
      const message = error instanceof Error ? error.message : "Submission failed"
      toast.error(message)
    }
  }

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Available Teachers</CardTitle>
          <CardDescription>Select a teacher to open the feedback form</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {activeTeachers.length === 0 && (
            <p className="text-sm text-slate-500">No active teachers are currently available.</p>
          )}
          {activeTeachers.map((teacher) => (
            <button
              key={teacher.id}
              type="button"
              className={`w-full rounded-lg border p-3 text-left transition ${
                teacherId === teacher.id ? "border-primary bg-primary/5" : "hover:bg-slate-50"
              }`}
              onClick={() => setTeacherId(teacher.id)}
            >
              <p className="font-medium">{teacher.name}</p>
              <p className="text-sm text-slate-500">{teacher.department}</p>
              <p className="text-xs text-slate-500">{teacher.designation}</p>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Feedback Form</CardTitle>
          <CardDescription>
            {selectedTeacher
              ? `Submit feedback for ${selectedTeacher.name}`
              : "Select a teacher from Available Teachers"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={onSubmit}>
            <Field label="Selected Teacher">
              <Input value={selectedTeacher ? `${selectedTeacher.name} - ${selectedTeacher.department}` : ""} disabled />
            </Field>
            <Field label="Evaluation Period">
              <Input value={semester} onChange={(e) => setSemester(e.target.value)} placeholder="e.g. 2026-S1" />
            </Field>
            <div className="grid gap-3 md:grid-cols-2">
              <RatingField label="Teaching Clarity" value={ratingTeachingClarity} onChange={setRatingTeachingClarity} />
              <RatingField label="Subject Knowledge" value={ratingSubjectKnowledge} onChange={setRatingSubjectKnowledge} />
              <RatingField label="Communication Skills" value={ratingCommunicationSkills} onChange={setRatingCommunicationSkills} />
              <RatingField label="Student Interaction" value={ratingStudentInteraction} onChange={setRatingStudentInteraction} />
              <RatingField label="Punctuality" value={ratingPunctuality} onChange={setRatingPunctuality} />
              <RatingField
                label="Overall Satisfaction"
                value={ratingOverallSatisfaction}
                onChange={setRatingOverallSatisfaction}
              />
            </div>
            <Field label="Additional Comments (Optional)">
              <Textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} />
            </Field>
            <Button className="w-full" type="submit" disabled={!selectedTeacher}>
              Submit Feedback
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="xl:col-span-3">
        <CardHeader>
          <CardTitle>My Submitted Feedback</CardTitle>
          <CardDescription>{submitted.length} entries</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {submitted.length === 0 && <p className="text-sm text-slate-500">No feedback submitted yet.</p>}
          {submitted.map((row) => (
            <div key={row.id} className="rounded-lg border p-3">
              <div className="flex items-center justify-between">
                <p className="font-medium">{row.teacher_name}</p>
                <Badge variant="secondary">{row.average_rating} / 5</Badge>
              </div>
              <p className="text-sm text-slate-500">{row.semester} • {new Date(row.created_at).toLocaleDateString()}</p>
              <p className="text-sm mt-1">{row.comment || "-"}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function TeacherFeedbackPanel({ rows }: { rows: FeedbackItem[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Feedback</CardTitle>
        <CardDescription>{rows.length} entries</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && <p className="text-sm text-slate-500">No feedback received yet.</p>}
        {rows.map((row) => (
          <div key={row.id} className="rounded-lg border p-3">
            <div className="flex justify-between">
              <p className="font-medium">{row.student_name || "Student"}</p>
              <Badge>{row.average_rating} / 5</Badge>
            </div>
            <p className="text-xs text-slate-500">{row.semester} • {new Date(row.created_at).toLocaleDateString()}</p>
            <p className="text-sm mt-1">{row.comment || "-"}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function AdminFeedbackPanel({ teachers }: { teachers: TeacherRecord[] }) {
  const [teacherId, setTeacherId] = useState("")
  const [rows, setRows] = useState<FeedbackItem[]>([])

  useEffect(() => {
    if (!teacherId) return
    void loadTeacherRows(teacherId)
  }, [teacherId])

  async function loadTeacherRows(id: string) {
    try {
      const payload = await getTeacherFeedback(id, 1, 100)
      setRows(payload.items)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load feedback"
      toast.error(message)
    }
  }

  const average = useMemo(() => {
    if (rows.length === 0) return 0
    return Number((rows.reduce((sum, row) => sum + row.average_rating, 0) / rows.length).toFixed(2))
  }, [rows])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Teacher Feedback Overview</CardTitle>
        <CardDescription>Filtered by teacher</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Select value={teacherId} onValueChange={setTeacherId}>
          <SelectTrigger className="w-72">
            <SelectValue placeholder="Select teacher" />
          </SelectTrigger>
          <SelectContent>
            {teachers.map((teacher) => (
              <SelectItem key={teacher.id} value={teacher.id}>
                {teacher.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {teacherId && (
          <div>
            <p className="text-sm text-slate-500">Average rating: {average} / 5</p>
            <p className="text-sm text-slate-500">Total feedback: {rows.length}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function RatingField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <Field label={label}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select rating" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="5">5 - Excellent</SelectItem>
          <SelectItem value="4">4 - Good</SelectItem>
          <SelectItem value="3">3 - Average</SelectItem>
          <SelectItem value="2">2 - Needs Improvement</SelectItem>
          <SelectItem value="1">1 - Poor</SelectItem>
        </SelectContent>
      </Select>
    </Field>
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
