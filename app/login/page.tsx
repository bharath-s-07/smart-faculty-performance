"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { GraduationCap, Eye, EyeOff, BarChart3, Users, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { authenticateCredentials, setStoredSession, type UserRole } from "@/lib/auth"

export default function LoginPage() {
  const router = useRouter()
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{
    identifier?: string
    password?: string
    form?: string
  }>({})
  const [isLoading, setIsLoading] = useState(false)

  function getDashboardPath(role: UserRole) {
    if (role === "admin") return "/dashboard"
    if (role === "teacher") return "/dashboard/faculty-performance"
    return "/dashboard/feedback"
  }

  function validate() {
    const errs: typeof errors = {}
    if (!identifier.trim()) errs.identifier = "Email is required"
    if (!password) errs.password = "Password is required"
    else if (password.length < 8) errs.password = "Password must be at least 8 characters"
    return errs
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setIsLoading(true)
    try {
      const session = await authenticateCredentials(identifier, password)
      setStoredSession(session)
      router.push(getDashboardPath(session.user.role))
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to sign in. Please try again."
      setErrors((prev) => ({ ...prev, form: message }))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-primary p-12 text-primary-foreground">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-foreground/15">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold tracking-tight">SFPP</span>
          </div>
        </div>

        <div className="space-y-8">
          <h1 className="text-4xl font-bold leading-tight text-balance">
            Smart Faculty Performance Predictor
          </h1>
          <p className="text-lg leading-relaxed text-primary-foreground/80">
            Built for arts and science colleges to track teaching outcomes, student feedback, and
            academic progress across departments like English, Tamil, History, Commerce, BBA, and
            BCA.
          </p>

          <div className="grid grid-cols-1 gap-4">
            <FeatureItem
              icon={<BarChart3 className="h-5 w-5" />}
              title="Performance Analytics"
              description="Comprehensive dashboards and trend analysis"
            />
            <FeatureItem
              icon={<Users className="h-5 w-5" />}
              title="Student Feedback"
              description="Collect and analyze student sentiment"
            />
            <FeatureItem
              icon={<TrendingUp className="h-5 w-5" />}
              title="Self-Comparison"
              description="Track personal growth over semesters"
            />
          </div>
        </div>

        <p className="text-sm text-primary-foreground/50">
          &copy; {new Date().getFullYear()} Smart Faculty Performance Predictor (SFPP)
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-foreground">SFPP</span>
          </div>

          <Card className="border-border/60 shadow-lg">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold text-foreground">Sign in to SFPP</CardTitle>
              <CardDescription>Use your admin-created email and password</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="identifier">Email</Label>
                  <Input
                    id="identifier"
                    type="email"
                    placeholder="e.g. user@student.in"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value)
                      if (errors.identifier) {
                        setErrors((prev) => ({ ...prev, identifier: undefined }))
                      }
                    }}
                    className={errors.identifier ? "border-destructive" : ""}
                  />
                  {errors.identifier && <p className="text-sm text-destructive">{errors.identifier}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        if (errors.password) {
                          setErrors((prev) => ({ ...prev, password: undefined }))
                        }
                      }}
                      className={errors.password ? "border-destructive pr-10" : "pr-10"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                </div>

                {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}

                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Signing in...
                    </span>
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-foreground/10">
        {icon}
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-primary-foreground/70">{description}</p>
      </div>
    </div>
  )
}
