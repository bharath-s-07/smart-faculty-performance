"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { GraduationCap, Eye, EyeOff, BarChart3, Users, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  authenticateCredentials,
  registerFacultyAccount,
  setStoredSession,
  type UserRole,
} from "@/lib/auth"

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [signupName, setSignupName] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPassword, setSignupPassword] = useState("")
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showSignupPassword, setShowSignupPassword] = useState(false)
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<{
    identifier?: string
    password?: string
    signupName?: string
    signupEmail?: string
    signupPassword?: string
    signupConfirmPassword?: string
    form?: string
  }>({})
  const [isLoading, setIsLoading] = useState(false)
  const facultyEmailPattern = /^[a-z][a-z0-9._-]*@edu\.in$/i

  function getDashboardPath(role: UserRole) {
    if (role === "admin") return "/dashboard"
    if (role === "faculty") return "/dashboard/faculty-performance"
    return "/dashboard/feedback"
  }

  function validate() {
    const errs: typeof errors = {}
    if (!identifier.trim()) errs.identifier = "Username or email is required"
    if (!password) errs.password = "Password is required"
    else if (password.length < 6) errs.password = "Password must be at least 6 characters"
    return errs
  }

  function validateSignup() {
    const errs: typeof errors = {}
    if (!signupName.trim()) errs.signupName = "Name is required"
    if (!signupEmail.trim()) {
      errs.signupEmail = "Email is required"
    } else if (!facultyEmailPattern.test(signupEmail.trim())) {
      errs.signupEmail = "Faculty email must be in format facultyname@edu.in"
    }
    if (!signupPassword) errs.signupPassword = "Password is required"
    else if (signupPassword.length < 6) errs.signupPassword = "Password must be at least 6 characters"
    if (!signupConfirmPassword) errs.signupConfirmPassword = "Confirm your password"
    else if (signupConfirmPassword !== signupPassword) {
      errs.signupConfirmPassword = "Passwords do not match"
    }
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

  async function handleFacultySignup(e: React.FormEvent) {
    e.preventDefault()
    const errs = validateSignup()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setIsLoading(true)
    try {
      await registerFacultyAccount({
        name: signupName,
        email: signupEmail,
        password: signupPassword,
      })
      const session = await authenticateCredentials(signupEmail, signupPassword)
      setStoredSession(session)
      router.push("/dashboard/faculty-performance")
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create faculty account. Please try again."
      setErrors((prev) => ({ ...prev, form: message }))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left branding panel */}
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
            Built for arts and science colleges to track teaching outcomes, student feedback, and academic progress across departments like English, Tamil, History, Commerce, BBA, and BCA.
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

      {/* Right login panel */}
      <div className="flex flex-1 items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-foreground">SFPP</span>
          </div>

          <Card className="border-border/60 shadow-lg">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-2xl font-bold text-foreground">
                {mode === "signin" ? "Sign in to SFPP" : "Faculty Sign Up"}
              </CardTitle>
              <CardDescription>
                {mode === "signin"
                  ? "Use your arts college username/email and password"
                  : "Create a faculty account with format facultyname@edu.in"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mode === "signin" ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="identifier">Username or Email</Label>
                    <Input
                      id="identifier"
                      type="text"
                      placeholder="e.g. karthika.devi or karthika.devi@artscollege.edu"
                      value={identifier}
                      onChange={(e) => {
                        setIdentifier(e.target.value)
                        if (errors.identifier) {
                          setErrors((prev) => ({ ...prev, identifier: undefined }))
                        }
                      }}
                      className={errors.identifier ? "border-destructive" : ""}
                    />
                    {errors.identifier && (
                      <p className="text-sm text-destructive">{errors.identifier}</p>
                    )}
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
                          if (errors.password)
                            setErrors((prev) => ({ ...prev, password: undefined }))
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
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password}</p>
                    )}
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

                  <div className="flex items-center justify-between text-sm">
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => {}}
                    >
                      Forgot password?
                    </button>
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => {
                        setErrors({})
                        setMode("signup")
                      }}
                    >
                      Faculty sign up
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleFacultySignup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <Input
                      id="signup-name"
                      type="text"
                      placeholder="e.g. Dr. Karthika Devi"
                      value={signupName}
                      onChange={(e) => {
                        setSignupName(e.target.value)
                        if (errors.signupName) {
                          setErrors((prev) => ({ ...prev, signupName: undefined }))
                        }
                      }}
                      className={errors.signupName ? "border-destructive" : ""}
                    />
                    {errors.signupName && (
                      <p className="text-sm text-destructive">{errors.signupName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Faculty Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="e.g. bharath@edu.in"
                      value={signupEmail}
                      onChange={(e) => {
                        setSignupEmail(e.target.value)
                        if (errors.signupEmail) {
                          setErrors((prev) => ({ ...prev, signupEmail: undefined }))
                        }
                      }}
                      className={errors.signupEmail ? "border-destructive" : ""}
                    />
                    {errors.signupEmail && (
                      <p className="text-sm text-destructive">{errors.signupEmail}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showSignupPassword ? "text" : "password"}
                        placeholder="Create a password"
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value)
                          if (errors.signupPassword)
                            setErrors((prev) => ({ ...prev, signupPassword: undefined }))
                        }}
                        className={errors.signupPassword ? "border-destructive pr-10" : "pr-10"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword(!showSignupPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showSignupPassword ? "Hide password" : "Show password"}
                      >
                        {showSignupPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.signupPassword && (
                      <p className="text-sm text-destructive">{errors.signupPassword}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signup-confirm-password">Confirm Password</Label>
                    <div className="relative">
                      <Input
                        id="signup-confirm-password"
                        type={showSignupConfirmPassword ? "text" : "password"}
                        placeholder="Re-enter password"
                        value={signupConfirmPassword}
                        onChange={(e) => {
                          setSignupConfirmPassword(e.target.value)
                          if (errors.signupConfirmPassword)
                            setErrors((prev) => ({ ...prev, signupConfirmPassword: undefined }))
                        }}
                        className={errors.signupConfirmPassword ? "border-destructive pr-10" : "pr-10"}
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={showSignupConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showSignupConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.signupConfirmPassword && (
                      <p className="text-sm text-destructive">{errors.signupConfirmPassword}</p>
                    )}
                  </div>

                  {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}

                  <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                        Creating account...
                      </span>
                    ) : (
                      "Create Faculty Account"
                    )}
                  </Button>

                  <div className="text-center text-sm">
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => {
                        setErrors({})
                        setMode("signin")
                      }}
                    >
                      Back to sign in
                    </button>
                  </div>
                </form>
              )}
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
