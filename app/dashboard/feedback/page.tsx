"use client"

import { useState } from "react"
import { useRole } from "@/lib/role-context"
import { feedbackEntries, facultyProfiles } from "@/lib/mock-data"
import { StarRating } from "@/components/star-rating"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import { Search, Send, CheckCircle2 } from "lucide-react"

export default function FeedbackPage() {
  const { role } = useRole()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Feedback</h2>
        <p className="text-muted-foreground">
          {role === "student"
            ? "Submit and manage your feedback"
            : role === "faculty"
              ? "View feedback from students"
              : "View all feedback across faculty"}
        </p>
      </div>

      {role === "student" && <StudentFeedbackView />}
      {role === "faculty" && <FacultyFeedbackView />}
      {role === "admin" && <AdminFeedbackView />}
    </div>
  )
}

function StudentFeedbackView() {
  const [facultyId, setFacultyId] = useState("")
  const [course, setCourse] = useState("")
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const maxChars = 500

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!facultyId || !course || rating === 0 || comment.length < 10) {
      toast.error("Please fill all fields with valid input")
      return
    }
    setSubmitted(true)
    toast.success("Feedback submitted successfully!")
    setTimeout(() => {
      setFacultyId("")
      setCourse("")
      setRating(0)
      setComment("")
      setSubmitted(false)
    }, 2000)
  }

  const studentFeedback = feedbackEntries.filter((f) => f.studentName === "Ankit Verma")

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Submit Feedback Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Submit Feedback</CardTitle>
          <CardDescription>Rate your faculty and share your experience</CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <CheckCircle2 className="h-12 w-12 text-success" />
              <p className="text-lg font-semibold text-foreground">Thank you!</p>
              <p className="text-sm text-muted-foreground">Your feedback has been recorded.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="faculty">Faculty</Label>
                <Select value={facultyId} onValueChange={setFacultyId}>
                  <SelectTrigger id="faculty">
                    <SelectValue placeholder="Select faculty" />
                  </SelectTrigger>
                  <SelectContent>
                    {facultyProfiles.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.name} - {f.department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="course">Course / Subject</Label>
                <Input
                  id="course"
                  placeholder="e.g., Data Structures"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Rating</Label>
                <StarRating value={rating} onChange={setRating} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">Comments</Label>
                <Textarea
                  id="comment"
                  placeholder="Share your experience (min 10 characters)..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value.slice(0, maxChars))}
                  rows={4}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {comment.length}/{maxChars}
                </p>
              </div>

              <Button type="submit" className="w-full gap-2">
                <Send className="h-4 w-4" />
                Submit Feedback
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Past Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your Past Feedback</CardTitle>
          <CardDescription>{studentFeedback.length} feedback entries</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {studentFeedback.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">No feedback submitted yet.</p>
          ) : (
            studentFeedback.map((f) => (
              <div key={f.id} className="rounded-lg border p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-foreground">{f.facultyName}</p>
                  <StarRating value={f.rating} readonly size="sm" />
                </div>
                <p className="text-sm text-muted-foreground">{f.course} &middot; {f.date}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.comment}</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function FacultyFeedbackView() {
  const facultyFeedback = feedbackEntries.filter((f) => f.facultyId === "f1")

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Received Feedback</CardTitle>
        <CardDescription>
          {facultyFeedback.length} feedback entries from students
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {facultyFeedback.map((f) => (
          <div key={f.id} className="rounded-lg border p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">{f.studentName}</p>
                <p className="text-sm text-muted-foreground">{f.course} &middot; {f.date}</p>
              </div>
              <StarRating value={f.rating} readonly size="sm" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.comment}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function AdminFeedbackView() {
  const [search, setSearch] = useState("")
  const [filterRating, setFilterRating] = useState("all")

  const filtered = feedbackEntries.filter((f) => {
    const matchesSearch =
      f.facultyName.toLowerCase().includes(search.toLowerCase()) ||
      f.studentName.toLowerCase().includes(search.toLowerCase()) ||
      f.course.toLowerCase().includes(search.toLowerCase())
    const matchesRating =
      filterRating === "all" || f.rating === Number(filterRating)
    return matchesSearch && matchesRating
  })

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">All Feedback</CardTitle>
            <CardDescription>{filtered.length} entries</CardDescription>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-9 w-48"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={filterRating} onValueChange={setFilterRating}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ratings</SelectItem>
                {[5, 4, 3, 2, 1].map((r) => (
                  <SelectItem key={r} value={String(r)}>
                    {r} Star{r > 1 ? "s" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Faculty</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="hidden lg:table-cell">Comment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.facultyName}</TableCell>
                  <TableCell>{f.studentName}</TableCell>
                  <TableCell>{f.course}</TableCell>
                  <TableCell>
                    <StarRating value={f.rating} readonly size="sm" />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{f.date}</TableCell>
                  <TableCell className="hidden max-w-xs lg:table-cell">
                    <p className="text-sm text-muted-foreground line-clamp-2">{f.comment}</p>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
