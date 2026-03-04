"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  createStaffAccount,
  deleteStaffAccount,
  listStaffAccounts,
  type StaffAccount,
  type StaffStatus,
  updateStaffAccount,
} from "@/lib/staff-accounts"

const STAFF_LIMIT = 4

export function AdminStaffManager() {
  const [staffList, setStaffList] = useState<StaffAccount[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [createName, setCreateName] = useState("")
  const [createPassword, setCreatePassword] = useState("")
  const [draftById, setDraftById] = useState<Record<string, { name: string; status: StaffStatus; password: string }>>({})

  async function loadStaff() {
    setIsLoading(true)
    try {
      const rows = await listStaffAccounts()
      setStaffList(rows)
      setDraftById(
        rows.reduce<Record<string, { name: string; status: StaffStatus; password: string }>>((acc, row) => {
          acc[row.id] = { name: row.name, status: row.status, password: "" }
          return acc
        }, {})
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load staff accounts"
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadStaff()
  }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!createName.trim()) {
      toast.error("Staff name is required")
      return
    }
    if (createPassword.length < 8) {
      toast.error("Password must be at least 8 characters")
      return
    }
    if (staffList.length >= STAFF_LIMIT) {
      toast.error("Maximum of four staff accounts allowed")
      return
    }

    setIsSaving(true)
    try {
      const nextList = await createStaffAccount({
        name: createName.trim(),
        password: createPassword,
      })
      setStaffList(nextList)
      setCreateName("")
      setCreatePassword("")
      setDraftById(
        nextList.reduce<Record<string, { name: string; status: StaffStatus; password: string }>>((acc, row) => {
          acc[row.id] = { name: row.name, status: row.status, password: "" }
          return acc
        }, {})
      )
      toast.success("Staff account created")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create staff account"
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpdate(staffId: string) {
    const current = staffList.find((s) => s.id === staffId)
    const draft = draftById[staffId]
    if (!current || !draft) return

    const patch: { name?: string; status?: StaffStatus; password?: string } = {}
    if (draft.name.trim() && draft.name.trim() !== current.name) {
      patch.name = draft.name.trim()
    }
    if (draft.status !== current.status) {
      patch.status = draft.status
    }
    if (draft.password) {
      if (draft.password.length < 8) {
        toast.error("Updated password must be at least 8 characters")
        return
      }
      patch.password = draft.password
    }
    if (Object.keys(patch).length === 0) {
      toast.message("No changes to save")
      return
    }

    setIsSaving(true)
    try {
      const nextList = await updateStaffAccount(staffId, patch)
      setStaffList(nextList)
      setDraftById(
        nextList.reduce<Record<string, { name: string; status: StaffStatus; password: string }>>((acc, row) => {
          acc[row.id] = { name: row.name, status: row.status, password: "" }
          return acc
        }, {})
      )
      toast.success("Staff account updated")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update staff account"
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(staffId: string) {
    setIsSaving(true)
    try {
      const nextList = await deleteStaffAccount(staffId)
      setStaffList(nextList)
      setDraftById(
        nextList.reduce<Record<string, { name: string; status: StaffStatus; password: string }>>((acc, row) => {
          acc[row.id] = { name: row.name, status: row.status, password: "" }
          return acc
        }, {})
      )
      toast.success("Staff account deleted")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete staff account"
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Admin Staff Management</CardTitle>
        <CardDescription>
          Manage staff accounts directly in MongoDB using protected admin APIs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleCreate} className="grid gap-3 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="staff-name">Staff Name</Label>
            <Input
              id="staff-name"
              value={createName}
              onChange={(event) => setCreateName(event.target.value)}
              placeholder="e.g. Arun Prakash"
              disabled={isSaving || staffList.length >= STAFF_LIMIT}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="staff-password">Password</Label>
            <Input
              id="staff-password"
              type="password"
              value={createPassword}
              onChange={(event) => setCreatePassword(event.target.value)}
              placeholder="Minimum 8 characters"
              disabled={isSaving || staffList.length >= STAFF_LIMIT}
            />
          </div>
          <div className="flex items-end gap-2">
            <Button type="submit" disabled={isSaving || staffList.length >= STAFF_LIMIT}>
              Create Staff
            </Button>
            <Badge variant={staffList.length >= STAFF_LIMIT ? "destructive" : "secondary"}>
              {staffList.length}/{STAFF_LIMIT}
            </Badge>
          </div>
        </form>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reset Password</TableHead>
                <TableHead className="w-[220px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!isLoading && staffList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No staff accounts found.
                  </TableCell>
                </TableRow>
              )}
              {staffList.map((staff) => (
                <TableRow key={staff.id}>
                  <TableCell>
                    <Input
                      value={draftById[staff.id]?.name ?? staff.name}
                      onChange={(event) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [staff.id]: {
                            ...(prev[staff.id] ?? { name: staff.name, status: staff.status, password: "" }),
                            name: event.target.value,
                          },
                        }))
                      }
                      disabled={isSaving}
                    />
                  </TableCell>
                  <TableCell className="font-mono text-xs">{staff.email}</TableCell>
                  <TableCell>
                    <Select
                      value={draftById[staff.id]?.status ?? staff.status}
                      onValueChange={(value: StaffStatus) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [staff.id]: {
                            ...(prev[staff.id] ?? { name: staff.name, status: staff.status, password: "" }),
                            status: value,
                          },
                        }))
                      }
                      disabled={isSaving}
                    >
                      <SelectTrigger className="w-[140px]">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                        <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="password"
                      value={draftById[staff.id]?.password ?? ""}
                      onChange={(event) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [staff.id]: {
                            ...(prev[staff.id] ?? { name: staff.name, status: staff.status, password: "" }),
                            password: event.target.value,
                          },
                        }))
                      }
                      placeholder="Optional"
                      disabled={isSaving}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => void handleUpdate(staff.id)} disabled={isSaving}>
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => void handleDelete(staff.id)}
                        disabled={isSaving}
                      >
                        Delete
                      </Button>
                    </div>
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
