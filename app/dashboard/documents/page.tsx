"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DocumentDetailSheet } from "@/components/document-detail-sheet"
import { DocumentViewer } from "@/components/document-viewer"
import {
  Search,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Upload,
  Filter,
  ChevronRight,
  PauseCircle,
  SkipForward,
  Eye,
  Download,
} from "lucide-react"
import {
  type DocumentRequirement,
  type UploadedDocument,
  type UserRole,
  type DocumentStatus,
  documentRequirements,
  sampleCustomers,
  getStatusColor,
  getStatusLabel,
  formatDate,
  formatFileSize,
  downloadDocument,
  getClarificationComment,
} from "@/lib/mock-data"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import Loading from "./loading"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
}

interface DocumentWithRequirement extends UploadedDocument {
  requirement: DocumentRequirement
}

export default function DocumentsPage() {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTab, setSelectedTab] = useState<"all" | DocumentStatus>("all")
  const [selectedDocument, setSelectedDocument] = useState<DocumentWithRequirement | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [viewingDocument, setViewingDocument] = useState<DocumentWithRequirement | null>(null)
  const searchParams = useSearchParams()

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  // Pre-select tab from URL query parameter
  useEffect(() => {
    const statusParam = searchParams.get("status")
    if (statusParam) {
      const validStatuses: (DocumentStatus | "all")[] = ["all", "approved", "pending_approval", "in_progress", "clarification_requested", "rejected", "not_started"]
      if (validStatuses.includes(statusParam as DocumentStatus | "all")) {
        setSelectedTab(statusParam as "all" | DocumentStatus)
      }
    }
  }, [searchParams])

  if (!user) return null

  // Get customer's data
  const customerData = sampleCustomers.find(c => c.contactEmail === user.email)

  if (!customerData) {
    return (
      <div className="p-6 lg:p-8">
        <Card>
          <CardContent className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-foreground">No Customer Data Found</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Please contact support if you believe this is an error.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Combine documents with requirements
  const documentsWithRequirements: DocumentWithRequirement[] = customerData.documents
    .map(doc => {
      const requirement = documentRequirements.find(r => r.id === doc.requirementId)
      return requirement ? { ...doc, requirement } : null
    })
    .filter((doc): doc is DocumentWithRequirement => doc !== null)

  // Get requirements without uploaded documents
  const missingRequirements = documentRequirements.filter(
    req => !customerData.documents.some(d => d.requirementId === req.id)
  )

  // Filter documents
  const filteredDocuments = documentsWithRequirements.filter(doc => {
    const matchesSearch = doc.requirement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedTab === "all" || doc.status === selectedTab
    return matchesSearch && matchesStatus
  })

  // Statistics
  const stats = {
    total: documentRequirements.length,
    uploaded: documentsWithRequirements.length,
    approved: documentsWithRequirements.filter(d => d.status === "approved").length,
    pending: documentsWithRequirements.filter(d => d.status === "pending_approval").length,
    actionRequired: documentsWithRequirements.filter(
      d => d.status === "clarification_requested" || d.status === "rejected"
    ).length,
    notStarted: missingRequirements.length,
  }

  const completionPercentage = Math.round(
    (stats.approved / documentRequirements.filter(r => r.required).length) * 100
  )

  const openDocumentDetail = (doc: DocumentWithRequirement) => {
    setSelectedDocument(doc)
    setIsSheetOpen(true)
  }

  return (
    <Suspense fallback={<Loading />}>
      <div className="p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold text-foreground">My Documents</h1>
            <p className="text-muted-foreground">
              Track and manage your onboarding documents
            </p>
          </div>
          <Link href="/dashboard/upload">
            <Button>
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </Button>
          </Link>
        </div>

        {/* Progress Card */}
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h2 className="text-lg font-medium">Onboarding Progress</h2>
                <p className="text-primary-foreground/70 text-sm mt-1">
                  {customerData.companyName} - Started {formatDate(customerData.onboardingStartDate)}
                </p>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-3xl font-semibold">{completionPercentage}%</div>
                  <div className="text-xs text-primary-foreground/70">Complete</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-semibold">{stats.approved}/{stats.total}</div>
                  <div className="text-xs text-primary-foreground/70">Documents Approved</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-semibold">{stats.actionRequired}</div>
                  <div className="text-xs text-primary-foreground/70">Action Required</div>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="h-2 bg-primary-foreground/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-foreground transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as typeof selectedTab)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending_approval">Pending</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
              <TabsTrigger value="clarification_requested">Action Needed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Documents Grid */}
        <TooltipProvider>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Uploaded Documents */}
            {filteredDocuments.map(doc => (
              <Card
                key={doc.id}
                className="cursor-pointer hover:border-accent/50 transition-colors"
                onClick={() => openDocumentDetail(doc)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                      doc.status === "approved" ? "bg-emerald-100" :
                      doc.status === "rejected" ? "bg-red-100" :
                      doc.status === "clarification_requested" ? "bg-orange-100" :
                      doc.status === "pending_approval" ? "bg-amber-100" :
                      doc.status === "deferred" ? "bg-purple-100" :
                      doc.status === "waived" ? "bg-slate-100" :
                      "bg-muted"
                    )}>
                      {doc.status === "approved" ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : doc.status === "rejected" ? (
                        <XCircle className="h-5 w-5 text-red-600" />
                      ) : doc.status === "clarification_requested" ? (
                        <AlertCircle className="h-5 w-5 text-orange-600" />
                      ) : doc.status === "pending_approval" ? (
                        <Clock className="h-5 w-5 text-amber-600" />
                      ) : doc.status === "deferred" ? (
                        <PauseCircle className="h-5 w-5 text-purple-600" />
                      ) : doc.status === "waived" ? (
                        <SkipForward className="h-5 w-5 text-slate-600" />
                      ) : (
                        <FileText className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-medium text-foreground truncate">
                            {doc.requirement.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {doc.requirement.category}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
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
                        <span className="text-xs text-muted-foreground">
                          {formatDate(doc.uploadedAt)}
                        </span>
                      </div>
                      {doc.comments.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-2 line-clamp-1">
                          {doc.comments[doc.comments.length - 1].content}
                        </p>
                      )}
                      {/* Quick Actions */}
                      <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 h-8 text-xs bg-transparent"
                          onClick={(e) => {
                            e.stopPropagation()
                            setViewingDocument(doc)
                          }}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 h-8 text-xs bg-transparent"
                          onClick={(e) => {
                            e.stopPropagation()
                            if (doc.previewUrl) {
                              downloadDocument(doc.previewUrl, doc.fileName)
                            }
                          }}
                        >
                          <Download className="mr-1 h-3 w-3" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Missing Documents (only show in "all" tab) */}
            {selectedTab === "all" && missingRequirements.map(req => (
              <Card key={req.id} className="border-dashed">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-medium text-foreground truncate">
                            {req.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {req.category}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <Badge variant="secondary" className="bg-muted text-muted-foreground">
                          Not Started
                        </Badge>
                        {req.required && (
                          <span className="text-xs text-amber-600 font-medium">
                            Required
                          </span>
                        )}
                      </div>
                      <Link href="/dashboard/upload" className="block mt-3">
                        <Button variant="outline" size="sm" className="w-full bg-transparent">
                          <Upload className="mr-2 h-3 w-3" />
                          Upload
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TooltipProvider>

        {/* Empty State */}
        {filteredDocuments.length === 0 && selectedTab !== "all" && (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">No Documents Found</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    No documents match your current filters.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Document Detail Sheet */}
        <DocumentDetailSheet
          document={selectedDocument}
          isOpen={isSheetOpen}
          onClose={() => {
            setIsSheetOpen(false)
            setSelectedDocument(null)
          }}
          userRole={user.role}
        />

        {/* Document Viewer */}
        <DocumentViewer
          document={viewingDocument}
          isOpen={!!viewingDocument}
          onClose={() => setViewingDocument(null)}
        />
      </div>
    </Suspense>
  )
}
