"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DocumentDetailSheet } from "@/components/document-detail-sheet"
import { DocumentViewer } from "@/components/document-viewer"
import {
  Search,
  Building2,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  ChevronRight,
  Users,
  TrendingUp,
  Upload,
  PauseCircle,
  SkipForward,
  Eye,
  Download,
} from "lucide-react"
import {
  type DocumentRequirement,
  type UploadedDocument,
  type UserRole,
  type Customer,
  documentRequirements,
  sampleCustomers,
  getStatusColor,
  getStatusLabel,
  formatDate,
  downloadDocument,
  getClarificationComment,
} from "@/lib/mock-data"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
}

interface DocumentWithRequirement extends UploadedDocument {
  requirement: DocumentRequirement
  customerName: string
  customerId: string
}

const Loading = () => null

export default function CustomersPage() {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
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

  if (!user) return null

  // Get all documents with customer info
  const allDocuments: DocumentWithRequirement[] = sampleCustomers.flatMap(customer =>
    customer.documents.map(doc => {
      const requirement = documentRequirements.find(r => r.id === doc.requirementId)
      return requirement ? {
        ...doc,
        requirement,
        customerName: customer.companyName,
        customerId: customer.id,
      } : null
    }).filter((doc): doc is DocumentWithRequirement => doc !== null)
  )

  // Filter documents
  const filteredDocuments = allDocuments.filter(doc => {
    const matchesSearch = 
      doc.requirement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.fileName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCustomer = selectedCustomer === "all" || doc.customerId === selectedCustomer
    const matchesStatus = selectedStatus === "all" || doc.status === selectedStatus
    return matchesSearch && matchesCustomer && matchesStatus
  })

  // Group documents by customer
  const documentsByCustomer = filteredDocuments.reduce((acc, doc) => {
    if (!acc[doc.customerId]) {
      acc[doc.customerId] = {
        customer: sampleCustomers.find(c => c.id === doc.customerId)!,
        documents: [],
      }
    }
    acc[doc.customerId].documents.push(doc)
    return acc
  }, {} as Record<string, { customer: Customer; documents: DocumentWithRequirement[] }>)

  // Statistics
  const stats = {
    totalCustomers: sampleCustomers.length,
    totalDocuments: allDocuments.length,
    pendingReview: allDocuments.filter(d => d.status === "pending_approval").length,
    approved: allDocuments.filter(d => d.status === "approved").length,
    actionRequired: allDocuments.filter(
      d => d.status === "clarification_requested" || d.status === "rejected"
    ).length,
  }

  const openDocumentDetail = (doc: DocumentWithRequirement) => {
    setSelectedDocument(doc)
    setIsSheetOpen(true)
  }

  // Calculate customer completion
  const getCustomerCompletion = (customer: Customer) => {
    const requiredDocs = documentRequirements.filter(r => r.required)
    const approvedDocs = customer.documents.filter(
      d => d.status === "approved" && requiredDocs.some(r => r.id === d.requirementId)
    )
    return Math.round((approvedDocs.length / requiredDocs.length) * 100)
  }

  return (
    <Suspense fallback={<Loading />}>
      <div className="p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold text-foreground">Customer Documents</h1>
            <p className="text-muted-foreground">
              {user.role === "relationship_manager"
                ? "Manage and support your customers' onboarding"
                : "Review and approve customer submissions"
              }
            </p>
          </div>
          {user.role === "relationship_manager" && (
            <Link href="/dashboard/upload">
              <Button>
                <Upload className="mr-2 h-4 w-4" />
                Upload on Behalf
              </Button>
            </Link>
          )}
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Customers</p>
                  <p className="text-2xl font-semibold text-foreground">{stats.totalCustomers}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center">
                  <Users className="h-5 w-5 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Review</p>
                  <p className="text-2xl font-semibold text-foreground">{stats.pendingReview}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Approved</p>
                  <p className="text-2xl font-semibold text-foreground">{stats.approved}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Action Needed</p>
                  <p className="text-2xl font-semibold text-foreground">{stats.actionRequired}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents or customers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="All Customers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Customers</SelectItem>
              {sampleCustomers.map(customer => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.companyName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending_approval">Pending Review</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="clarification_requested">Clarification</SelectItem>
              <SelectItem value="deferred">Deferred</SelectItem>
              <SelectItem value="waived">Waived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Customer Cards */}
        <div className="space-y-6">
          {Object.values(documentsByCustomer).map(({ customer, documents }) => (
            <Card key={customer.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Building2 className="h-5 w-5" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base">{customer.companyName}</CardTitle>
                      <CardDescription>
                        {customer.contactName} • Started {formatDate(customer.onboardingStartDate)}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="text-sm font-medium text-foreground">
                        {getCustomerCompletion(customer)}% Complete
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {customer.documents.filter(d => d.status === "approved").length} of{" "}
                        {documentRequirements.filter(r => r.required).length} required
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {documents.map(doc => (
                    <button
                      key={doc.id}
                      onClick={() => openDocumentDetail(doc)}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
                    >
                      <div className={cn(
                        "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                        doc.status === "approved" ? "bg-emerald-100" :
                        doc.status === "rejected" ? "bg-red-100" :
                        doc.status === "clarification_requested" ? "bg-orange-100" :
                        doc.status === "pending_approval" ? "bg-amber-100" :
                        doc.status === "deferred" ? "bg-purple-100" :
                        doc.status === "waived" ? "bg-slate-100" :
                        "bg-card"
                      )}>
                        {doc.status === "approved" ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : doc.status === "rejected" ? (
                          <XCircle className="h-4 w-4 text-red-600" />
                        ) : doc.status === "clarification_requested" ? (
                          <AlertCircle className="h-4 w-4 text-orange-600" />
                        ) : doc.status === "pending_approval" ? (
                          <Clock className="h-4 w-4 text-amber-600" />
                        ) : doc.status === "deferred" ? (
                          <PauseCircle className="h-4 w-4 text-purple-600" />
                        ) : doc.status === "waived" ? (
                          <SkipForward className="h-4 w-4 text-slate-600" />
                        ) : (
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {doc.requirement.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(doc.uploadedAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={(e) => {
                            e.stopPropagation()
                            setViewingDocument(doc)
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
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {Object.keys(documentsByCustomer).length === 0 && (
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
