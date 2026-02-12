"use client"

import { useState } from "react"
import { notifications as initialNotifications } from "@/lib/mock-data"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Info, CheckCircle2, AlertTriangle, XCircle, Check } from "lucide-react"

const typeIcons = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: XCircle,
}

const typeColors = {
  info: "text-primary bg-primary/10",
  success: "text-success bg-success/10",
  warning: "text-warning bg-warning/10",
  destructive: "text-destructive bg-destructive/10",
}

export default function NotificationsPage() {
  const [notifs, setNotifs] = useState(initialNotifications)
  const [tab, setTab] = useState("all")

  const unreadCount = notifs.filter((n) => !n.read).length

  const filtered =
    tab === "all"
      ? notifs
      : tab === "unread"
        ? notifs.filter((n) => !n.read)
        : notifs.filter((n) => n.read)

  function markAsRead(id: string) {
    setNotifs((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  function markAllAsRead() {
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Notifications</h2>
          <p className="text-muted-foreground">
            {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead} className="gap-2">
            <Check className="h-4 w-4" />
            Mark All as Read
          </Button>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">
            All
            <Badge variant="secondary" className="ml-1.5">{notifs.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread
            {unreadCount > 0 && (
              <Badge className="ml-1.5">{unreadCount}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="read">Read</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="mt-4 space-y-3">
          {filtered.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                <Info className="h-10 w-10 text-muted-foreground/40" />
                <p className="text-muted-foreground">No notifications to show.</p>
              </CardContent>
            </Card>
          ) : (
            filtered.map((n) => {
              const Icon = typeIcons[n.type]
              const colorClass = typeColors[n.type]
              return (
                <Card
                  key={n.id}
                  className={`transition-colors ${!n.read ? "border-primary/20 bg-primary/[0.02]" : ""}`}
                >
                  <CardContent className="flex items-start gap-4 p-4">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${colorClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p
                            className={`text-sm ${!n.read ? "font-semibold text-foreground" : "font-medium text-foreground"}`}
                          >
                            {n.title}
                          </p>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {n.description}
                          </p>
                        </div>
                        {!n.read && (
                          <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">{n.timestamp}</span>
                        {!n.read && (
                          <button
                            onClick={() => markAsRead(n.id)}
                            className="text-xs font-medium text-primary hover:underline"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
