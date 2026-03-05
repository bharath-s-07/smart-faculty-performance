"use client"

import { useState } from "react"
import { useRole } from "@/lib/role-context"
import { documents as initialDocuments } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import {
  Upload,
  FileText,
  Eye,
  Download,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from "lucide-react"

const statusStyles = {
  approved: "bg-success/10 text-success border-success/30",
  pending: "bg-warning/10 text-warning border-warning/30",
  rejected: "bg-destructive/10 text-destructive border-destructive/30",
}

export default function DocumentsPage() {
  const { role } = useRole()
  const [docs, setDocs] = useState(initialDocuments)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [reviewDoc, setReviewDoc] = useState<(typeof initialDocuments)[0] | null>(null)

  // Upload form state
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("")

  function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!title || !category) {
      toast.error("Please fill in all required fields")
      return
    }
    setIsUploading(true)
    setUploadProgress(0)

    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          setTitle("")
          setDescription("")
          setCategory("")
          toast.success("Document uploaded successfully!")
          return 0
        }
        return p + 20
      })
    }, 300)
  }

  function handleApprove(id: string) {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "approved" as const } : d))
    )
    setReviewDoc(null)
    toast.success("Document approved")
  }

  function handleReject(id: string) {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "rejected" as const } : d))
    )
    setReviewDoc(null)
    toast.success("Document rejected")
  }

  const filteredDocs =
    role === "teacher"
      ? docs.filter((d) => d.uploadedBy === "Dr. Priya Sharma")
      : docs

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Documents</h2>
        <p className="text-muted-foreground">
          {role === "teacher"
            ? "Upload and manage your documents"
            : "Review and manage faculty documents"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upload form (faculty only) */}
        {role === "teacher" && (
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-base">Upload Document</CardTitle>
              <CardDescription>Submit a new document for review</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="doc-title">Title</Label>
                  <Input
                    id="doc-title"
                    placeholder="Document title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="doc-desc">Description</Label>
                  <Textarea
                    id="doc-desc"
                    placeholder="Brief description..."
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="doc-cat">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="doc-cat">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Publication">Publication</SelectItem>
                      <SelectItem value="Certificate">Certificate</SelectItem>
                      <SelectItem value="Project">Project</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="rounded-lg border-2 border-dashed p-6 text-center">
                  <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Drag and drop or click to browse
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    PDF, DOC, DOCX up to 10MB
                  </p>
                </div>

                {isUploading && (
                  <div className="space-y-1">
                    <Progress value={uploadProgress} className="h-2" />
                    <p className="text-xs text-muted-foreground text-right">
                      {uploadProgress}%
                    </p>
                  </div>
                )}

                <Button type="submit" className="w-full gap-2" disabled={isUploading}>
                  <Upload className="h-4 w-4" />
                  {isUploading ? "Uploading..." : "Upload Document"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Documents Table */}
        <Card className={role === "teacher" ? "lg:col-span-2" : "lg:col-span-3"}>
          <CardHeader>
            <CardTitle className="text-base">
              {role === "admin" ? "All Documents" : "My Documents"}
            </CardTitle>
            <CardDescription>{filteredDocs.length} documents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    {role === "admin" && <TableHead>Uploaded By</TableHead>}
                    <TableHead>Category</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocs.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{d.title}</span>
                        </div>
                      </TableCell>
                      {role === "admin" && (
                        <TableCell className="text-muted-foreground">{d.uploadedBy}</TableCell>
                      )}
                      <TableCell className="text-muted-foreground">{d.category}</TableCell>
                      <TableCell className="font-mono text-muted-foreground">{d.version}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusStyles[d.status]}>
                          {d.status.charAt(0).toUpperCase() + d.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{d.date}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View</span>
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download</span>
                          </Button>
                          {role === "teacher" && (
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <RefreshCw className="h-4 w-4" />
                              <span className="sr-only">Replace</span>
                            </Button>
                          )}
                          {role === "admin" && d.status === "pending" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs"
                              onClick={() => setReviewDoc(d)}
                            >
                              Review
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Review Dialog (Admin) */}
      <Dialog open={!!reviewDoc} onOpenChange={() => setReviewDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Document</DialogTitle>
            <DialogDescription>
              Review and approve or reject this document submission.
            </DialogDescription>
          </DialogHeader>
          {reviewDoc && (
            <div className="space-y-3">
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <p className="font-medium text-foreground">{reviewDoc.title}</p>
                <p className="text-sm text-muted-foreground">
                  Uploaded by {reviewDoc.uploadedBy} on {reviewDoc.date}
                </p>
                <p className="text-sm text-muted-foreground">
                  Category: {reviewDoc.category} &middot; Version: {reviewDoc.version}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="review-comment">Review Comments (optional)</Label>
                <Textarea id="review-comment" placeholder="Add review comments..." rows={3} />
              </div>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="gap-2 border-destructive/30 text-destructive hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => reviewDoc && handleReject(reviewDoc.id)}
            >
              <XCircle className="h-4 w-4" />
              Reject
            </Button>
            <Button
              className="gap-2"
              onClick={() => reviewDoc && handleApprove(reviewDoc.id)}
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
