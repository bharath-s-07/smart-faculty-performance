"use client"

import { useRole } from "@/lib/role-context"
import { KpiCard } from "@/components/kpi-card"
import {
  kpiData,
  performanceTrend,
  ratingDistribution,
  sentimentBreakdown,
  notifications,
  academicEvents,
  feedbackEntries,
  adminQuickStats,
} from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StarRating } from "@/components/star-rating"
import { AdminStaffManager } from "@/components/admin-staff-manager"
import Link from "next/link"
import {
  Users,
  CalendarDays,
  FolderOpen,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  MessageSquare,
} from "lucide-react"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts"

export default function DashboardPage() {
  const { role, user } = useRole()
  const kpis = kpiData[role]

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div>
        <h2 className="text-2xl font-bold text-foreground text-balance">
          Welcome, {user.name}
        </h2>
        <p className="text-muted-foreground">
          Role: <span className="capitalize font-medium">{role}</span> &middot; {user.department}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Performance Trend Line Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Performance Trend Over Time</CardTitle>
            <CardDescription>Score progression across semesters</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="semester" tick={{ fontSize: 12 }} className="text-muted-foreground" />
                  <YAxis tick={{ fontSize: 12 }} domain={[50, 100]} className="text-muted-foreground" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="Overall"
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Rating Distribution Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rating Distribution</CardTitle>
            <CardDescription>Student feedback ratings breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ratingDistribution}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="rating" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sentiment Donut + Role-specific section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Sentiment Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sentiment Breakdown</CardTitle>
            <CardDescription>Overall feedback sentiment</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sentimentBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {sentimentBreakdown.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Role-specific panels */}
        {role === "admin" && <AdminPanel />}
        {role === "faculty" && <FacultyPanel />}
        {role === "student" && <StudentPanel />}
      </div>

      {role === "admin" && <AdminStaffManager />}
    </div>
  )
}

function AdminPanel() {
  const recentNotifications = notifications.slice(0, 4)

  return (
    <>
      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Stats</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Faculty</p>
                <p className="text-lg font-bold text-foreground">{adminQuickStats.totalFaculty}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success/10 text-success">
                <CalendarDays className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Events</p>
                <p className="text-lg font-bold text-foreground">{adminQuickStats.totalEvents}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning/10 text-warning">
                <FolderOpen className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Documents</p>
                <p className="text-lg font-bold text-foreground">{adminQuickStats.pendingDocs}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Notifications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Notifications</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/notifications">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentNotifications.map((n) => (
            <div key={n.id} className="flex items-start gap-3">
              <div
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-muted-foreground/30" : "bg-primary"}`}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.timestamp}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  )
}

function FacultyPanel() {
  const recentFeedback = feedbackEntries.filter((f) => f.facultyId === "f1").slice(0, 3)

  return (
    <>
      {/* Self-comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your Performance</CardTitle>
          <CardDescription>Current vs previous semester</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg bg-muted p-4">
            <div>
              <p className="text-sm text-muted-foreground">Current Score</p>
              <p className="text-3xl font-bold text-foreground">82</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Previous</p>
              <p className="text-3xl font-bold text-muted-foreground">75</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-success" />
            <span className="font-semibold text-success">+7 (+9.3%)</span>
            <Badge variant="outline" className="ml-auto border-success/30 text-success">
              Improving
            </Badge>
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-sm font-medium text-muted-foreground">Upcoming Events</p>
            {academicEvents.slice(0, 2).map((e) => (
              <div key={e.id} className="flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <span className="text-foreground">{e.title}</span>
                <span className="ml-auto text-xs text-muted-foreground">{e.date}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Feedback */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Feedback</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/feedback">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentFeedback.map((f) => (
            <div key={f.id} className="space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">{f.studentName}</p>
                <StarRating value={f.rating} readonly size="sm" />
              </div>
              <p className="text-sm text-muted-foreground">{f.course}</p>
              <p className="text-xs text-muted-foreground line-clamp-2">{f.comment}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  )
}

function StudentPanel() {
  return (
    <>
      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button asChild className="w-full justify-start gap-2">
            <Link href="/dashboard/feedback">
              <MessageSquare className="h-4 w-4" />
              Submit Feedback
            </Link>
          </Button>
          <Button variant="outline" asChild className="w-full justify-start gap-2">
            <Link href="/dashboard/academic-events">
              <CalendarDays className="h-4 w-4" />
              View Academic Events
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Upcoming events */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Upcoming Events</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/academic-events">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {academicEvents
            .filter((e) => e.targetRoles.includes("student"))
            .slice(0, 3)
            .map((e) => (
              <div key={e.id} className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <span className="text-xs font-bold leading-none">
                    {new Date(e.date).toLocaleDateString("en", { day: "2-digit" })}
                  </span>
                  <span className="text-[10px] uppercase leading-none">
                    {new Date(e.date).toLocaleDateString("en", { month: "short" })}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{e.title}</p>
                  <p className="text-xs text-muted-foreground">{e.department}</p>
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
    </>
  )
}
