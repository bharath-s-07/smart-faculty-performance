"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  createManagedUser,
  deleteManagedUser,
  listManagedUsers,
  type AccountRole,
  type AccountStatus,
  type ManagedUserAccount,
  updateManagedUser,
} from "@/lib/user-accounts"
import { COLLEGE_DEPARTMENTS } from "@/lib/departments"

type UserDraft = {
  name: string
  email: string
  role: AccountRole
  department: string
  group: "ARTS" | "SCIENCE" | ""
  status: AccountStatus
  password: string
}

const ROLE_DOMAIN: Record<AccountRole, string> = {
  ADMIN: "admin.in",
  TEACHER: "teacher.in",
  STUDENT: "student.in",
}

function emptyDraft(user: ManagedUserAccount): UserDraft {
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department || "",
    group: user.group || "",
    status: user.status,
    password: "",
  }
}

function validateRoleEmail(role: AccountRole, email: string) {
  const domain = email.trim().toLowerCase().split("@")[1] || ""
  return domain === ROLE_DOMAIN[role]
}

export function AdminUserManager() {
  const [users, setUsers] = useState<ManagedUserAccount[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [createName, setCreateName] = useState("")
  const [createEmail, setCreateEmail] = useState("")
  const [createRole, setCreateRole] = useState<AccountRole>("TEACHER")
  const [createDepartment, setCreateDepartment] = useState("")
  const [createGroup, setCreateGroup] = useState<"ARTS" | "SCIENCE" | "">("")
  const [createPassword, setCreatePassword] = useState("")
  const [draftById, setDraftById] = useState<Record<string, UserDraft>>({})

  const roleCounts = useMemo(() => {
    return users.reduce(
      (acc, user) => {
        acc.total += 1
        if (user.role === "ADMIN") acc.admin += 1
        if (user.role === "TEACHER") acc.teacher += 1
        if (user.role === "STUDENT") acc.student += 1
        return acc
      },
      { total: 0, admin: 0, teacher: 0, student: 0 }
    )
  }, [users])

  async function loadUsers() {
    setIsLoading(true)
    try {
      const rows = await listManagedUsers()
      setUsers(rows)
      setDraftById(
        rows.reduce<Record<string, UserDraft>>((acc, row) => {
          acc[row.id] = emptyDraft(row)
          return acc
        }, {})
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load users"
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!createName.trim()) {
      toast.error("Name is required")
      return
    }
    if (!createEmail.trim()) {
      toast.error("Email is required")
      return
    }
    if (!validateRoleEmail(createRole, createEmail)) {
      toast.error(`Email must end with @${ROLE_DOMAIN[createRole]} for ${createRole}`)
      return
    }
    if (createRole === "TEACHER" && !createDepartment.trim()) {
      toast.error("Department is required for teacher accounts")
      return
    }
    if (createRole === "STUDENT" && !createGroup) {
      toast.error("Group is required for student accounts")
      return
    }
    if (createPassword.length < 8) {
      toast.error("Default password must be at least 8 characters")
      return
    }

    setIsSaving(true)
    try {
      const nextUsers = await createManagedUser({
        name: createName.trim(),
        email: createEmail.trim().toLowerCase(),
        role: createRole,
        department: createRole === "TEACHER" ? createDepartment.trim() : undefined,
        group: createRole === "STUDENT" && createGroup ? createGroup : undefined,
        password: createPassword,
      })
      setUsers(nextUsers)
      setDraftById(
        nextUsers.reduce<Record<string, UserDraft>>((acc, row) => {
          acc[row.id] = emptyDraft(row)
          return acc
        }, {})
      )
      setCreateName("")
      setCreateEmail("")
      setCreateRole("TEACHER")
      setCreateDepartment("")
      setCreateGroup("")
      setCreatePassword("")
      toast.success("Account created")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create account"
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpdate(userId: string) {
    const current = users.find((u) => u.id === userId)
    const draft = draftById[userId]
    if (!current || !draft) return

    if (!validateRoleEmail(draft.role, draft.email)) {
      toast.error(`Email must end with @${ROLE_DOMAIN[draft.role]} for ${draft.role}`)
      return
    }
    if (draft.role === "TEACHER" && !draft.department.trim()) {
      toast.error("Department is required for teacher accounts")
      return
    }
    if (draft.role === "STUDENT" && !draft.group) {
      toast.error("Group is required for student accounts")
      return
    }
    if (draft.password && draft.password.length < 8) {
      toast.error("Updated password must be at least 8 characters")
      return
    }

    const patch: {
      name?: string
      email?: string
      role?: AccountRole
      department?: string
      group?: "ARTS" | "SCIENCE"
      status?: AccountStatus
      password?: string
    } = {}

    if (draft.name.trim() && draft.name.trim() !== current.name) {
      patch.name = draft.name.trim()
    }
    if (draft.email.trim().toLowerCase() !== current.email.toLowerCase()) {
      patch.email = draft.email.trim().toLowerCase()
    }
    if (draft.role !== current.role) {
      patch.role = draft.role
    }
    if ((draft.department || "") !== (current.department || "")) {
      patch.department = draft.role === "TEACHER" ? draft.department.trim() : undefined
    }
    if ((draft.group || "") !== (current.group || "")) {
      patch.group = draft.role === "STUDENT" && draft.group ? draft.group : undefined
    }
    if (draft.status !== current.status) {
      patch.status = draft.status
    }
    if (draft.password) {
      patch.password = draft.password
    }

    if (Object.keys(patch).length === 0) {
      toast.message("No changes to save")
      return
    }

    setIsSaving(true)
    try {
      const nextUsers = await updateManagedUser(userId, patch)
      setUsers(nextUsers)
      setDraftById(
        nextUsers.reduce<Record<string, UserDraft>>((acc, row) => {
          acc[row.id] = emptyDraft(row)
          return acc
        }, {})
      )
      toast.success("Account updated")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update account"
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(userId: string) {
    setIsSaving(true)
    try {
      const nextUsers = await deleteManagedUser(userId)
      setUsers(nextUsers)
      setDraftById(
        nextUsers.reduce<Record<string, UserDraft>>((acc, row) => {
          acc[row.id] = emptyDraft(row)
          return acc
        }, {})
      )
      toast.success("Account deleted")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete account"
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Account Management</CardTitle>
        <CardDescription>
          Admin-controlled real-time CRUD for Teacher, Student, and Admin accounts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">Total: {roleCounts.total}</Badge>
          <Badge variant="secondary">Admins: {roleCounts.admin}</Badge>
          <Badge variant="secondary">Teachers: {roleCounts.teacher}</Badge>
          <Badge variant="secondary">Students: {roleCounts.student}</Badge>
        </div>

        <form onSubmit={handleCreate} className="grid gap-3 lg:grid-cols-6">
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="create-name">Name</Label>
            <Input
              id="create-name"
              value={createName}
              onChange={(event) => setCreateName(event.target.value)}
              placeholder="Full name"
              disabled={isSaving}
            />
          </div>
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="create-email">Email ID</Label>
            <Input
              id="create-email"
              value={createEmail}
              onChange={(event) => setCreateEmail(event.target.value)}
              placeholder={`e.g. user@${ROLE_DOMAIN[createRole]}`}
              disabled={isSaving}
            />
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <Select
              value={createRole}
              onValueChange={(value: AccountRole) => {
                setCreateRole(value)
                if (value !== "TEACHER") setCreateDepartment("")
                if (value !== "STUDENT") setCreateGroup("")
              }}
              disabled={isSaving}
            >
              <SelectTrigger>
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="TEACHER">Teacher</SelectItem>
                <SelectItem value="STUDENT">Student</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="create-password">Default Password</Label>
            <Input
              id="create-password"
              type="password"
              value={createPassword}
              onChange={(event) => setCreatePassword(event.target.value)}
              placeholder="Minimum 8 characters"
              disabled={isSaving}
            />
          </div>
          {createRole === "TEACHER" && (
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="create-department">Department</Label>
              <Select value={createDepartment} onValueChange={setCreateDepartment} disabled={isSaving}>
                <SelectTrigger id="create-department">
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
            </div>
          )}
          {createRole === "STUDENT" && (
            <div className="space-y-2 lg:col-span-2">
              <Label>Group</Label>
              <Select value={createGroup} onValueChange={(value: "ARTS" | "SCIENCE") => setCreateGroup(value)} disabled={isSaving}>
                <SelectTrigger>
                  <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ARTS">ARTS</SelectItem>
                  <SelectItem value="SCIENCE">SCIENCE</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="lg:col-span-4 flex items-end">
            <Button type="submit" disabled={isSaving}>Create Account</Button>
          </div>
        </form>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reset Password</TableHead>
                <TableHead className="w-[220px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!isLoading && users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No accounts found.
                  </TableCell>
                </TableRow>
              )}
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Input
                      value={draftById[user.id]?.name ?? user.name}
                      onChange={(event) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [user.id]: {
                            ...(prev[user.id] ?? emptyDraft(user)),
                            name: event.target.value,
                          },
                        }))
                      }
                      disabled={isSaving}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={draftById[user.id]?.email ?? user.email}
                      onChange={(event) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [user.id]: {
                            ...(prev[user.id] ?? emptyDraft(user)),
                            email: event.target.value,
                          },
                        }))
                      }
                      disabled={isSaving}
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={draftById[user.id]?.role ?? user.role}
                      onValueChange={(value: AccountRole) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [user.id]: {
                            ...(prev[user.id] ?? emptyDraft(user)),
                            role: value,
                            department:
                              value === "TEACHER"
                                ? (prev[user.id]?.department ?? user.department ?? "")
                                : "",
                            group: value === "STUDENT" ? (prev[user.id]?.group ?? user.group ?? "") : "",
                          },
                        }))
                      }
                      disabled={isSaving}
                    >
                      <SelectTrigger className="w-[130px]">
                        <SelectValue placeholder="Role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="TEACHER">Teacher</SelectItem>
                        <SelectItem value="STUDENT">Student</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    {(draftById[user.id]?.role ?? user.role) === "TEACHER" ? (
                      <Select
                        value={draftById[user.id]?.department ?? user.department ?? ""}
                        onValueChange={(value) =>
                          setDraftById((prev) => ({
                            ...prev,
                            [user.id]: {
                              ...(prev[user.id] ?? emptyDraft(user)),
                              department: value,
                            },
                          }))
                        }
                        disabled={isSaving}
                      >
                        <SelectTrigger className="w-[180px]">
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
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {(draftById[user.id]?.role ?? user.role) === "STUDENT" ? (
                      <Select
                        value={draftById[user.id]?.group || user.group || ""}
                        onValueChange={(value: "ARTS" | "SCIENCE") =>
                          setDraftById((prev) => ({
                            ...prev,
                            [user.id]: {
                              ...(prev[user.id] ?? emptyDraft(user)),
                              group: value,
                            },
                          }))
                        }
                        disabled={isSaving}
                      >
                        <SelectTrigger className="w-[130px]">
                          <SelectValue placeholder="Group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ARTS">ARTS</SelectItem>
                          <SelectItem value="SCIENCE">SCIENCE</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={draftById[user.id]?.status ?? user.status}
                      onValueChange={(value: AccountStatus) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [user.id]: {
                            ...(prev[user.id] ?? emptyDraft(user)),
                            status: value,
                          },
                        }))
                      }
                      disabled={isSaving}
                    >
                      <SelectTrigger className="w-[130px]">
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
                      value={draftById[user.id]?.password ?? ""}
                      onChange={(event) =>
                        setDraftById((prev) => ({
                          ...prev,
                          [user.id]: {
                            ...(prev[user.id] ?? emptyDraft(user)),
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
                      <Button size="sm" onClick={() => void handleUpdate(user.id)} disabled={isSaving}>
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => void handleDelete(user.id)}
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
