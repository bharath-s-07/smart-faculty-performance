import {
  TrendingUp,
  TrendingDown,
  Star,
  Heart,
  MessageSquare,
  Calendar,
  BookOpen,
  type LucideIcon,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const iconMap: Record<string, LucideIcon> = {
  TrendingUp,
  Star,
  Heart,
  MessageSquare,
  Calendar,
  BookOpen,
}

interface KpiCardProps {
  label: string
  value: string
  icon: string
  trend: string
  trendUp: boolean
}

export function KpiCard({ label, value, icon, trend, trendUp }: KpiCardProps) {
  const Icon = iconMap[icon] || TrendingUp
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1 text-sm">
          {trendUp ? (
            <TrendingUp className="h-4 w-4 text-success" />
          ) : (
            <TrendingDown className="h-4 w-4 text-destructive" />
          )}
          <span className={trendUp ? "font-medium text-success" : "font-medium text-destructive"}>
            {trend}
          </span>
          <span className="text-muted-foreground">vs last period</span>
        </div>
      </CardContent>
    </Card>
  )
}
