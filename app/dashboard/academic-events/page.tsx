"use client"

import { useState } from "react"
import { useRole } from "@/lib/role-context"
import { academicEvents as initialEvents } from "@/lib/mock-data"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { Plus, CalendarDays, Clock, MapPin, Users } from "lucide-react"

export default function AcademicEventsPage() {
  const { role } = useRole()
  const [events, setEvents] = useState(initialEvents)
  const [dialogOpen, setDialogOpen] = useState(false)

  // Create event form state
  const [newTitle, setNewTitle] = useState("")
  const [newDesc, setNewDesc] = useState("")
  const [newDate, setNewDate] = useState("")
  const [newTime, setNewTime] = useState("")
  const [newDept, setNewDept] = useState("")

  function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle || !newDate) {
      toast.error("Please fill in required fields")
      return
    }
    const newEvent = {
      id: `e${events.length + 1}`,
      title: newTitle,
      description: newDesc,
      date: newDate,
      time: newTime || "TBD",
      department: newDept || "All Departments",
      targetRoles: ["teacher", "student"],
      registered: false,
    }
    setEvents((prev) => [newEvent, ...prev])
    setNewTitle("")
    setNewDesc("")
    setNewDate("")
    setNewTime("")
    setNewDept("")
    setDialogOpen(false)
    toast.success("Event created successfully!")
  }

  function toggleRegistration(id: string) {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, registered: !e.registered } : e
      )
    )
  }

  const filteredEvents =
    role === "student"
      ? events.filter((e) => e.targetRoles.includes("student"))
      : events

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Academic Events</h2>
          <p className="text-muted-foreground">
            {role === "admin"
              ? "Create and manage academic events"
              : "View and participate in upcoming events"}
          </p>
        </div>

        {role === "admin" && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Event
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Event</DialogTitle>
                <DialogDescription>
                  Schedule a new academic event for faculty and students.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="event-title">Title *</Label>
                  <Input
                    id="event-title"
                    placeholder="Event title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-desc">Description</Label>
                  <Textarea
                    id="event-desc"
                    placeholder="Event description..."
                    rows={3}
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="event-date">Date *</Label>
                    <Input
                      id="event-date"
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="event-time">Time</Label>
                    <Input
                      id="event-time"
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event-dept">Department</Label>
                  <Select value={newDept} onValueChange={setNewDept}>
                    <SelectTrigger id="event-dept">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All Departments">All Departments</SelectItem>
                      <SelectItem value="Computer Science">Computer Science</SelectItem>
                      <SelectItem value="Electronics">Electronics</SelectItem>
                      <SelectItem value="Mechanical Engineering">Mechanical Engineering</SelectItem>
                      <SelectItem value="Mathematics">Mathematics</SelectItem>
                      <SelectItem value="Physics">Physics</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="submit">Create Event</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredEvents.map((event) => (
          <Card key={event.id} className="flex flex-col transition-shadow hover:shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <span className="text-lg font-bold leading-none">
                    {new Date(event.date).toLocaleDateString("en", { day: "2-digit" })}
                  </span>
                  <span className="text-[10px] font-medium uppercase leading-none">
                    {new Date(event.date).toLocaleDateString("en", { month: "short" })}
                  </span>
                </div>
                <Badge variant="outline" className="shrink-0">
                  {event.department}
                </Badge>
              </div>
              <CardTitle className="mt-3 text-base">{event.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                {event.description}
              </p>

              <div className="space-y-3">
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {event.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {event.targetRoles.map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(", ")}
                  </span>
                </div>

                {(role === "teacher" || role === "student") && (
                  <Button
                    variant={event.registered ? "secondary" : "default"}
                    className="w-full"
                    onClick={() => {
                      toggleRegistration(event.id)
                      toast.success(
                        event.registered ? "Registration cancelled" : "Registered successfully!"
                      )
                    }}
                  >
                    {event.registered ? "Registered" : "Participate"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
