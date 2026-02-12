"use client"

import { useState } from "react"
import { useRole } from "@/lib/role-context"
import {
  facultyProfiles,
  performanceTrend,
  teachingPerformance,
  feedbackEntries,
  sentimentBreakdown,
} from "@/lib/mock-data"
import { StarRating } from "@/components/star-rating"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Briefcase,
  Calendar,
} from "lucide-react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"

const statusConfig = {
  improving: { label: "Improving", color: "bg-success text-success-foreground" },
  stable: { label: "Stable", color: "bg-warning text-warning-foreground" },
  "needs-attention": { label: "Needs Attention", color: "bg-destructive text-destructive-foreground" },
}

const categoryOptions = ["Overall", "Teaching", "Academic", "Professional"]

export default function FacultyPerformancePage() {
  const { role } = useRole()
  const [selectedFaculty, setSelectedFaculty] = useState(
    role === "faculty" ? "f1" : facultyProfiles[0].id
  )
  const [category, setCategory] = useState("Overall")

  const faculty = facultyProfiles.find((f) => f.id === selectedFaculty) || facultyProfiles[0]
  const statusCfg = statusConfig[faculty.status]
  const scoreDiff = faculty.currentScore - faculty.previousScore
  const scorePct = ((scoreDiff / faculty.previousScore) * 100).toFixed(1)
  const facultyFeedback = feedbackEntries.filter((f) => f.facultyId === faculty.id)

  // Map chart data key based on category
  const dataKey =
    category === "Teaching"
      ? "teaching"
      : category === "Academic"
        ? "academic"
        : category === "Professional"
          ? "professional"
          : "score"

  return (
    <div className="space-y-6">
      {/* Header with faculty selector */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Faculty Performance</h2>
          <p className="text-muted-foreground">
            Track performance metrics and progress over time
          </p>
        </div>
        {role === "admin" && (
          <Select value={selectedFaculty} onValueChange={setSelectedFaculty}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {facultyProfiles.map((f) => (
                <SelectItem key={f.id} value={f.id}>
                  {f.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Faculty Profile Card + Self-comparison */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
            <Avatar className="h-20 w-20 bg-primary text-primary-foreground">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {faculty.avatar}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-bold text-foreground">{faculty.name}</h3>
                <Badge className={statusCfg.color}>{statusCfg.label}</Badge>
              </div>
              <p className="text-muted-foreground">{faculty.designation}</p>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4" />
                  {faculty.department}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Joined {new Date(faculty.joinDate).toLocaleDateString("en", { month: "short", year: "numeric" })}
                </span>
                <span>{faculty.experience} experience</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Self-comparison widget */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Self-Comparison</CardTitle>
            <CardDescription>Current vs previous period</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Current</p>
                <p className="text-3xl font-bold text-foreground">{faculty.currentScore}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Previous</p>
                <p className="text-3xl font-bold text-muted-foreground">{faculty.previousScore}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
              {scoreDiff > 0 ? (
                <TrendingUp className="h-5 w-5 text-success" />
              ) : scoreDiff < 0 ? (
                <TrendingDown className="h-5 w-5 text-destructive" />
              ) : (
                <Minus className="h-5 w-5 text-muted-foreground" />
              )}
              <span
                className={`font-semibold ${scoreDiff > 0 ? "text-success" : scoreDiff < 0 ? "text-destructive" : "text-muted-foreground"}`}
              >
                {scoreDiff > 0 ? "+" : ""}
                {scoreDiff} ({scoreDiff > 0 ? "+" : ""}
                {scorePct}%)
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Timeline */}
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Performance Timeline</CardTitle>
            <CardDescription>Score progression across semesters</CardDescription>
          </div>
          <div className="flex gap-2">
            {categoryOptions.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  category === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceTrend}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="semester" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[50, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                    color: "hsl(var(--foreground))",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={dataKey}
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  fill="url(#colorScore)"
                  dot={{ r: 4, fill: "hsl(var(--chart-1))" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Tabbed sections */}
      <Tabs defaultValue="teaching" className="space-y-4">
        <TabsList>
          <TabsTrigger value="teaching">Teaching Performance</TabsTrigger>
          <TabsTrigger value="feedback">Student Feedback</TabsTrigger>
          <TabsTrigger value="sentiment">Sentiment Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="teaching">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Teaching Performance</CardTitle>
              <CardDescription>Subject-wise scores and pass rates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead className="text-right">Score</TableHead>
                      <TableHead className="text-right">Pass Rate</TableHead>
                      <TableHead className="text-right">Trend</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teachingPerformance.map((row, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{row.subject}</TableCell>
                        <TableCell className="text-muted-foreground">{row.semester}</TableCell>
                        <TableCell className="text-right font-mono">{row.score}</TableCell>
                        <TableCell className="text-right font-mono">{row.passRate}%</TableCell>
                        <TableCell className="text-right">
                          {row.score >= 82 ? (
                            <TrendingUp className="ml-auto h-4 w-4 text-success" />
                          ) : row.score >= 75 ? (
                            <Minus className="ml-auto h-4 w-4 text-warning" />
                          ) : (
                            <TrendingDown className="ml-auto h-4 w-4 text-destructive" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Student Feedback Summary</CardTitle>
                  <CardDescription>
                    Average Rating: {(facultyFeedback.reduce((a, b) => a + b.rating, 0) / (facultyFeedback.length || 1)).toFixed(1)} | {facultyFeedback.length} entries
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {facultyFeedback.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No feedback available for this faculty.</p>
              ) : (
                facultyFeedback.map((f) => (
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
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sentiment">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sentiment Insights</CardTitle>
              <CardDescription>Feedback sentiment analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-6 md:flex-row">
                <div className="h-56 w-full md:w-1/2">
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
                <div className="flex flex-wrap gap-3">
                  {sentimentBreakdown.map((s) => (
                    <Badge
                      key={s.name}
                      variant="outline"
                      className="px-3 py-1.5 text-sm"
                      style={{ borderColor: s.fill, color: s.fill }}
                    >
                      {s.name}: {s.value}%
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
