"use client"

import { useState } from "react"
import { useRole } from "@/lib/role-context"
import { reportEntries } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "sonner"
import {
  Search,
  FileDown,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
} from "lucide-react"

type SortKey = "facultyName" | "overallScore" | "lastUpdated"
type SortDir = "asc" | "desc"

export default function ReportsPage() {
  const { role } = useRole()
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<SortKey>("overallScore")
  const [sortDir, setSortDir] = useState<SortDir>("desc")

  const data = role === "faculty"
    ? reportEntries.filter((r) => r.facultyName === "Dr. Priya Sharma")
    : reportEntries

  const filtered = data
    .filter(
      (r) =>
        r.facultyName.toLowerCase().includes(search.toLowerCase()) ||
        r.department.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      let cmp = 0
      if (sortKey === "facultyName") cmp = a.facultyName.localeCompare(b.facultyName)
      else if (sortKey === "overallScore") cmp = a.overallScore - b.overallScore
      else cmp = a.lastUpdated.localeCompare(b.lastUpdated)
      return sortDir === "asc" ? cmp : -cmp
    })

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("desc")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reports</h2>
          <p className="text-muted-foreground">
            {role === "faculty"
              ? "View your performance reports"
              : "View and export faculty performance reports"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => toast.success("PDF report downloaded (mock)")}
          >
            <FileDown className="h-4 w-4" />
            Download PDF
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => toast.success("Excel report downloaded (mock)")}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Download Excel
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base">Performance Reports</CardTitle>
              <CardDescription>{filtered.length} reports</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search faculty or department..."
                className="pl-9 w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => toggleSort("facultyName")}
                    >
                      Faculty
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>
                    <button
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => toggleSort("overallScore")}
                    >
                      Overall Score
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                  <TableHead>Trend</TableHead>
                  <TableHead>
                    <button
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                      onClick={() => toggleSort("lastUpdated")}
                    >
                      Last Updated
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No reports found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.facultyName}</TableCell>
                      <TableCell className="text-muted-foreground">{r.department}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold">{r.overallScore}</span>
                          <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${r.overallScore}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {r.trendUp ? (
                            <TrendingUp className="h-4 w-4 text-success" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-destructive" />
                          )}
                          <Badge
                            variant="outline"
                            className={
                              r.trendUp
                                ? "border-success/30 text-success"
                                : "border-destructive/30 text-destructive"
                            }
                          >
                            {r.trend}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{r.lastUpdated}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
