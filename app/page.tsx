"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Shield, Building2, Eye, EyeOff } from "lucide-react"

type UserRole = "customer" | "relationship_manager" | "analyst" | "admin"

interface DemoUser {
  email: string
  password: string
  role: UserRole
  name: string
  company?: string
}

const demoUsers: DemoUser[] = [
  { email: "john.smith@acmeltd.co.uk", password: "demo123", role: "customer", name: "John Smith", company: "ACME Ltd" },
  { email: "sarah.jones@meridianbank.co.uk", password: "demo123", role: "relationship_manager", name: "Sarah Jones" },
  { email: "michael.brown@meridianbank.co.uk", password: "demo123", role: "analyst", name: "Michael Brown" },
  { email: "ramesh.kumar@meridianbank.co.uk", password: "demo123", role: "admin", name: "Ramesh Kumar" },
]

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState<UserRole | "">("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Simulate authentication
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const user = demoUsers.find(
      (u) => u.email === email && u.password === password
    )

    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user))
      router.push("/dashboard")
    } else {
      setError("Invalid credentials. Please use one of the demo accounts.")
    }
    setIsLoading(false)
  }

  const handleDemoLogin = (user: DemoUser) => {
    setEmail(user.email)
    setPassword(user.password)
    setSelectedRole(user.role)
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 text-primary-foreground">
            <Building2 className="h-10 w-10" />
            <span className="text-2xl font-semibold tracking-tight">Meridian Bank</span>
          </div>
        </div>
        
        <div className="space-y-6">
          <h1 className="text-4xl lg:text-5xl font-semibold text-primary-foreground leading-tight text-balance">
            Commercial Onboarding Portal
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-md leading-relaxed">
            Securely upload, manage, and track your onboarding documents. Our streamlined process ensures a smooth journey to banking with Meridian.
          </p>
        </div>

        <div className="flex items-center gap-2 text-primary-foreground/60 text-sm">
          <Shield className="h-4 w-4" />
          <span>Bank-grade security with 256-bit encryption</span>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-3 justify-center">
            <Building2 className="h-8 w-8 text-primary" />
            <span className="text-xl font-semibold text-primary">Meridian Bank</span>
          </div>

          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl font-semibold text-foreground">Welcome back</h2>
            <p className="text-muted-foreground">Sign in to access your onboarding portal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.co.uk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Select your role</Label>
                <Select value={selectedRole} onValueChange={(value: UserRole) => setSelectedRole(value)}>
                  <SelectTrigger className="h-12">
                    <SelectValue placeholder="Choose your role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">Commercial Customer</SelectItem>
                    <SelectItem value="relationship_manager">Relationship Manager</SelectItem>
                    <SelectItem value="analyst">Analyst</SelectItem>
                    <SelectItem value="admin">Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {error && (
              <div className="bg-destructive/10 text-destructive px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          {/* Demo Accounts */}
          <Card className="border-dashed">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Demo Accounts</CardTitle>
              <CardDescription className="text-xs">
                Click to auto-fill credentials (password: demo123)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {demoUsers.map((user) => (
                <button
                  key={user.email}
                  type="button"
                  onClick={() => handleDemoLogin(user)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
                >
                  <div className="font-medium text-foreground">{user.name}</div>
                  <div className="text-muted-foreground text-xs">
                    {user.role === "customer" && `Commercial Customer - ${user.company}`}
                    {user.role === "relationship_manager" && "Relationship Manager"}
                    {user.role === "analyst" && "Analyst"}
                    {user.role === "admin" && "Administrator"}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  )
}
