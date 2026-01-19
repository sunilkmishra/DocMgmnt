"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  ArrowRight,
  TrendingUp,
  Users,
  FileWarning,
  Eye,
  Download,
  Building,
} from "lucide-react"
import {
  type UserRole,
  type DocumentStatus,
  type UploadedDocument,
  type DocumentRequirement,
  sampleCustomers,
  documentRequirements,
  users,
  getStatusColor,
  getStatusLabel,
  formatDate,
  downloadDocument,
  getClarificationComment,
} from "@/lib/mock-data"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { DocumentViewer } from "@/components/document-viewer"
import { DocumentDetailSheet } from "@/components/document-detail-sheet"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
  password?: string
  startDate?: string
  endDate?: string
}

interface DocumentWithRequirement extends UploadedDocument {
  requirement: DocumentRequirement
  customerName?: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [viewingDocument, setViewingDocument] = useState<DocumentWithRequirement | null>(null)
  const [selectedDocument, setSelectedDocument] = useState<DocumentWithRequirement | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  if (!user) return null

  // Get data based on user role
  const customerData = user.role === "customer"
    ? sampleCustomers.find(c => c.contactEmail === user.email)
    : null

  const allDocuments = user.role === "customer" && customerData
    ? customerData.documents
    : sampleCustomers.flatMap(c => c.documents)

  // Calculate statistics based on role
  let stats;
  if (user.role === "admin") {
    stats = {
      totalUsers: users.length,
      customers: users.filter(u => u.role === "customer").length,
      relationshipManagers: users.filter(u => u.role === "relationship_manager").length,
      analysts: users.filter(u => u.role === "analyst").length,
      admins: users.filter(u => u.role === "admin").length,
      totalCustomers: sampleCustomers.length,
      activeCustomers: sampleCustomers.filter(c => c.documents.length > 0).length,
      totalDocumentTypes: documentRequirements.length,
      requiredDocuments: documentRequirements.filter(d => d.required).length,
      optionalDocuments: documentRequirements.filter(d => !d.required).length,
    }
  } else {
    stats = {
      total: user.role === "customer" ? documentRequirements.length : allDocuments.length,
      approved: allDocuments.filter(d => d.status === "approved").length,
      pending: allDocuments.filter(d => d.status === "pending_approval").length,
      inProgress: allDocuments.filter(d => d.status === "in_progress").length,
      clarificationNeeded: allDocuments.filter(d => d.status === "clarification_requested").length,
      rejected: allDocuments.filter(d => d.status === "rejected").length,
      notStarted: user.role === "customer" && customerData
        ? documentRequirements.filter(r => !customerData.documents.some(d => d.requirementId === r.id)).length
        : 0,
    }
  }

  const completionPercentage = user.role === "customer" && customerData && 'approved' in stats
    ? Math.round((stats.approved! / documentRequirements.filter(r => r.required).length) * 100)
    : 'total' in stats ? Math.round((stats.approved! / Math.max(stats.total!, 1)) * 100) : 0

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Welcome Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-foreground">
          Welcome back, {user.name.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground">
          {user.role === "customer" && "Track your onboarding progress and manage your documents"}
          {user.role === "relationship_manager" && "Manage customer onboarding and document submissions"}
          {user.role === "analyst" && "Review and approve customer documents"}
          {user.role === "admin" && "Manage users, customers, and document types"}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {user.role === "admin" ? (
          <>
            <Link href="/dashboard/users">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-blue-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Users</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).totalUsers}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/admin-customers">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-green-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Customers</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).totalCustomers}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                      <Building className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/document-types">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-purple-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Document Types</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).totalDocumentTypes}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/admin-customers">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-orange-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Active Customers</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).activeCustomers}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </>
        ) : user.role === "customer" ? (
          <>
            <Link href="/dashboard/documents">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-accent/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Completion</p>
                      <p className="text-3xl font-semibold text-foreground">{completionPercentage}%</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-accent" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/documents?status=approved">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-emerald-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Documents Approved</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).approved}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/documents?status=pending_approval">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-amber-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Awaiting Review</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).pending}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-amber-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/documents?status=clarification_requested">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-orange-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Action Required</p>
                      <p className="text-3xl font-semibold text-foreground">
                        {(stats as any).clarificationNeeded + (stats as any).rejected + (stats as any).notStarted}
                      </p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                      <AlertCircle className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </>
        ) : (
          <>
            <Link href="/dashboard/customers">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-accent/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Customers</p>
                      <p className="text-3xl font-semibold text-foreground">{sampleCustomers.length}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-accent/20 flex items-center justify-center">
                      <Users className="h-6 w-6 text-accent" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/review">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-amber-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Pending Review</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).pending}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-amber-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/customers">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-emerald-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Documents Approved</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).approved}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/dashboard/review">
              <Card className="cursor-pointer hover:shadow-md transition-shadow hover:border-orange-500/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Clarifications Needed</p>
                      <p className="text-3xl font-semibold text-foreground">{(stats as any).clarificationNeeded}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                      <FileWarning className="h-6 w-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Common tasks to get you started</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {user.role === "customer" && (
              <>
                <Link href="/dashboard/upload">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <Upload className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">Upload Documents</div>
                        <div className="text-xs text-muted-foreground">Submit new onboarding documents</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/documents">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">View My Documents</div>
                        <div className="text-xs text-muted-foreground">Check status and manage submissions</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
            {user.role === "relationship_manager" && (
              <>
                <Link href="/dashboard/customers">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">View Customers</div>
                        <div className="text-xs text-muted-foreground">Manage customer onboarding</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/upload">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <Upload className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">Upload on Behalf</div>
                        <div className="text-xs text-muted-foreground">Submit documents for customers</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
            {user.role === "analyst" && (
              <>
                <Link href="/dashboard/review">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-amber-600" />
                      <div className="text-left">
                        <div className="font-medium">Review Queue</div>
                        <div className="text-xs text-muted-foreground">{stats.pending} documents pending review</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/customers">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">All Customers</div>
                        <div className="text-xs text-muted-foreground">View all customer submissions</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
            {user.role === "admin" && (
              <>
                <Link href="/dashboard/users">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">User Management</div>
                        <div className="text-xs text-muted-foreground">Create and manage user accounts</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/admin-customers">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">Customer Management</div>
                        <div className="text-xs text-muted-foreground">Create and manage customer profiles</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/document-types">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <FileWarning className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">Document Types</div>
                        <div className="text-xs text-muted-foreground">Manage document requirements</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/dashboard/document-requirements-business">
                  <Button variant="outline" className="w-full justify-between h-auto py-4 bg-transparent">
                    <div className="flex items-center gap-3">
                      <FileWarning className="h-5 w-5 text-accent" />
                      <div className="text-left">
                        <div className="font-medium">Business Requirements</div>
                        <div className="text-xs text-muted-foreground">Configure by customer type</div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>Latest document updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {allDocuments
                .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
                .slice(0, 5)
                .map((doc) => {
                  const requirement = documentRequirements.find(r => r.id === doc.requirementId)
                  const customer = sampleCustomers.find(c => c.documents.some(d => d.id === doc.id))
                  
                  return (
                    <div
                      key={doc.id}
                      role="button"
                      tabIndex={0}
                      className="w-full flex items-start gap-3 pb-3 border-b border-border last:border-0 last:pb-0 text-left hover:bg-muted/50 rounded-lg p-2 -mx-2 transition-colors cursor-pointer"
                      onClick={() => {
                        console.log("[v0] Recent Activity item clicked", { doc, requirement })
                        if (requirement) {
                          setSelectedDocument({
                            ...doc,
                            requirement,
                            customerName: customer?.companyName,
                          })
                          setIsSheetOpen(true)
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          if (requirement) {
                            setSelectedDocument({
                              ...doc,
                              requirement,
                              customerName: customer?.companyName,
                            })
                            setIsSheetOpen(true)
                          }
                        }
                      }}
                    >
                      <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {requirement?.name || doc.fileName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {user.role !== "customer" && customer && `${customer.companyName} • `}
                              {formatDate(doc.uploadedAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                if (requirement) {
                                  setViewingDocument({
                                    ...doc,
                                    requirement,
                                    customerName: customer?.companyName,
                                  })
                                }
                              }}
                              title="View Document"
                            >
                              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                if (doc.previewUrl) {
                                  downloadDocument(doc.previewUrl, doc.fileName)
                                }
                              }}
                              title="Download Document"
                            >
                              <Download className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                            <TooltipProvider>
                              {doc.status === "clarification_requested" ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Badge className={`${getStatusColor(doc.status)} cursor-help`} variant="secondary">
                                      {getStatusLabel(doc.status)}
                                    </Badge>
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-xs">
                                    <p>{getClarificationComment(doc)}</p>
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                <Badge className={getStatusColor(doc.status)} variant="secondary">
                                  {getStatusLabel(doc.status)}
                                </Badge>
                              )}
                            </TooltipProvider>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Document Requirements Overview (Customer only) */}
      {user.role === "customer" && customerData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Document Requirements</CardTitle>
            <CardDescription>Complete all required documents to finish your onboarding</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {documentRequirements
                .filter(req => req.required)
                .slice(0, 6)
                .map((req) => {
                  const uploadedDoc = customerData.documents.find(d => d.requirementId === req.id)
                  const status = uploadedDoc?.status || "not_started"
                  
                  return (
                    <button
                      type="button"
                      key={req.id}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer text-left"
                      onClick={() => {
                        if (uploadedDoc) {
                          setSelectedDocument({
                            ...uploadedDoc,
                            requirement: req,
                            customerName: customerData.companyName,
                          })
                          setIsSheetOpen(true)
                        } else {
                          router.push(`/dashboard/upload?requirement=${req.id}`)
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        {status === "approved" ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : status === "rejected" ? (
                          <XCircle className="h-5 w-5 text-red-600" />
                        ) : status === "pending_approval" ? (
                          <Clock className="h-5 w-5 text-amber-600" />
                        ) : status === "clarification_requested" ? (
                          <AlertCircle className="h-5 w-5 text-orange-600" />
                        ) : (
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-foreground">{req.name}</p>
                          <p className="text-xs text-muted-foreground">{req.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {uploadedDoc && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                setViewingDocument({
                                  ...uploadedDoc,
                                  requirement: req,
                                  customerName: customerData.companyName,
                                })
                              }}
                              title="View Document"
                            >
                              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                if (uploadedDoc.previewUrl) {
                                  downloadDocument(uploadedDoc.previewUrl, uploadedDoc.fileName)
                                }
                              }}
                              title="Download Document"
                            >
                              <Download className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                          </>
                        )}
                        <TooltipProvider>
                          {status === "clarification_requested" && uploadedDoc ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Badge className={`${getStatusColor(status)} cursor-help`} variant="secondary">
                                  {getStatusLabel(status)}
                                </Badge>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <p>{getClarificationComment(uploadedDoc)}</p>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <Badge className={getStatusColor(status)} variant="secondary">
                              {getStatusLabel(status)}
                            </Badge>
                          )}
                        </TooltipProvider>
                      </div>
                    </button>
                  )
                })}
            </div>
            <Link href="/dashboard/documents" className="block mt-4">
              <Button variant="outline" className="w-full bg-transparent">
                View All Requirements
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Document Viewer */}
      <DocumentViewer
        document={viewingDocument}
        isOpen={!!viewingDocument}
        onClose={() => setViewingDocument(null)}
      />

      {/* Document Detail Sheet */}
      {selectedDocument && (
        <DocumentDetailSheet
          document={selectedDocument}
          isOpen={isSheetOpen}
          onClose={() => {
            setIsSheetOpen(false)
            setSelectedDocument(null)
          }}
          userRole={user.role}
        />
      )}
    </div>
  )
}
