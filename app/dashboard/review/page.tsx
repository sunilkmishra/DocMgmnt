"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Search,
  Building2,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  ChevronRight,
  Filter,
  Download,
  Eye,
  PauseCircle,
  SkipForward,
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
  formatDateTime,
  formatFileSize,
  downloadDocument,
  getClarificationComment,
} from "@/lib/mock-data"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { DocumentViewer } from "@/components/document-viewer"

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

type ReviewAction = "approve" | "reject" | "clarification" | "defer" | "waive"

const Loading = () => null

export default function ReviewPage() {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"date" | "customer">("date")
  const [selectedDocument, setSelectedDocument] = useState<DocumentWithRequirement | null>(null)
  const [reviewAction, setReviewAction] = useState<ReviewAction | null>(null)
  const [reviewComment, setReviewComment] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [viewingDocument, setViewingDocument] = useState<DocumentWithRequirement | null>(null)
  const [showEmailTemplate, setShowEmailTemplate] = useState(false)
  const [emailSubject, setEmailSubject] = useState("")
  const [emailBody, setEmailBody] = useState("")
  const searchParams = useSearchParams()

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  if (!user || user.role !== "analyst") return null

  // Get all pending documents
  const pendingDocuments: DocumentWithRequirement[] = sampleCustomers.flatMap(customer =>
    customer.documents
      .filter(doc => doc.status === "pending_approval")
      .map(doc => {
        const requirement = documentRequirements.find(r => r.id === doc.requirementId)
        return requirement ? {
          ...doc,
          requirement,
          customerName: customer.companyName,
          customerId: customer.id,
        } : null
      })
      .filter((doc): doc is DocumentWithRequirement => doc !== null)
  )

  // Filter and sort
  const filteredDocuments = pendingDocuments
    .filter(doc => {
      const matchesSearch = 
        doc.requirement.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.customerName.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCustomer = selectedCustomer === "all" || doc.customerId === selectedCustomer
      return matchesSearch && matchesCustomer
    })
    .sort((a, b) => {
      if (sortBy === "date") {
        return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      }
      return a.customerName.localeCompare(b.customerName)
    })

  const handleReview = async () => {
    if (!selectedDocument || !reviewAction) return
    
    setIsProcessing(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsProcessing(false)
    setSelectedDocument(null)
    setReviewAction(null)
    setReviewComment("")
  }

  const getActionTitle = () => {
    switch (reviewAction) {
      case "approve":
        return "Approve Document"
      case "reject":
        return "Reject Document"
      case "clarification":
        return "Request Clarification"
      case "defer":
        return "Defer Requirement"
      case "waive":
        return "Waive Requirement"
      default:
        return ""
    }
  }

  const getActionDescription = () => {
    switch (reviewAction) {
      case "approve":
        return "This document will be marked as approved and the customer will be notified."
      case "reject":
        return "This document will be rejected. Please provide a reason for the rejection."
      case "clarification":
        return "The customer will be asked to provide additional information or re-upload the document."
      case "defer":
        return "This requirement will be deferred to a future collection phase and flagged for follow-up."
      case "waive":
        return "This requirement will be waived and treated as satisfied. The customer will not need to provide this document."
      default:
        return ""
    }
  }

  const generateEmailTemplate = (doc: DocumentWithRequirement, action: ReviewAction) => {
    const customerName = doc.customerName
    const documentName = doc.requirement.name
    const analystName = user?.name || "Meridian Bank Compliance Team"

    let subject = ""
    let body = ""

    switch (action) {
      case "approve":
        subject = `Document Approved: ${documentName}`
        body = `Dear ${customerName} Team,

We are pleased to inform you that your submitted document "${documentName}" has been reviewed and approved by our compliance team.

Document Details:
- Document Type: ${documentName}
- File Name: ${doc.fileName}
- Submission Date: ${formatDateTime(doc.uploadedAt)}
- Review Date: ${formatDateTime(new Date().toISOString())}

Your onboarding process can now proceed to the next stage. If you have any questions about this approval, please don't hesitate to contact your relationship manager.

Best regards,
${analystName}
Compliance Analyst
Meridian Bank`
        break

      case "reject":
        subject = `Document Rejected: ${documentName}`
        body = `Dear ${customerName} Team,

After careful review, your submitted document "${documentName}" has been rejected by our compliance team.

Document Details:
- Document Type: ${documentName}
- File Name: ${doc.fileName}
- Submission Date: ${formatDateTime(doc.uploadedAt)}
- Review Date: ${formatDateTime(new Date().toISOString())}

Reason for Rejection:
${reviewComment}

Please prepare a corrected version of this document and resubmit it through our portal. Your relationship manager is available to assist you with any questions about the requirements.

Best regards,
${analystName}
Compliance Analyst
Meridian Bank`
        break

      case "clarification":
        subject = `Clarification Required: ${documentName}`
        body = `Dear ${customerName} Team,

We need additional information regarding your submitted document "${documentName}" to complete our compliance review.

Document Details:
- Document Type: ${documentName}
- File Name: ${doc.fileName}
- Submission Date: ${formatDateTime(doc.uploadedAt)}
- Review Date: ${formatDateTime(new Date())}

Additional Information Required:
${reviewComment}

Please provide the requested clarification or updated document through our portal. Your relationship manager is available to assist you with this process.

Best regards,
${analystName}
Compliance Analyst
Meridian Bank`
        break

      case "defer":
        subject = `Document Requirement Deferred: ${documentName}`
        body = `Dear ${customerName} Team,

Your document requirement "${documentName}" has been deferred to a future collection phase in your onboarding process.

Document Details:
- Document Type: ${documentName}
- File Name: ${doc.fileName}
- Submission Date: ${formatDateTime(doc.uploadedAt)}
- Review Date: ${formatDateTime(new Date())}

Reason for Deferral:
${reviewComment || "This requirement has been moved to a future collection phase to optimize your onboarding timeline."}

Your onboarding can proceed without this document for now. We will follow up with you when this requirement becomes active again. Your relationship manager will keep you informed of any updates.

Best regards,
${analystName}
Compliance Analyst
Meridian Bank`
        break

      case "waive":
        subject = `Document Requirement Waived: ${documentName}`
        body = `Dear ${customerName} Team,

Your document requirement "${documentName}" has been waived and is no longer required for your onboarding process.

Document Details:
- Document Type: ${documentName}
- File Name: ${doc.fileName}
- Submission Date: ${formatDateTime(doc.uploadedAt)}
- Review Date: ${formatDateTime(new Date())}

Reason for Waiver:
${reviewComment || "This requirement has been determined to be unnecessary for your specific onboarding scenario."}

You do not need to provide this document. Your onboarding process can continue without it. If you have any questions, please contact your relationship manager.

Best regards,
${analystName}
Compliance Analyst
Meridian Bank`
        break
    }

    setEmailSubject(subject)
    setEmailBody(body)
  }

  return (
    <Suspense fallback={<Loading />}>
      <div className="p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold text-foreground">Review Queue</h1>
          <p className="text-muted-foreground">
            Review and approve pending customer documents
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-800">Pending Review</p>
                  <p className="text-3xl font-semibold text-amber-900">{pendingDocuments.length}</p>
                </div>
                <Clock className="h-8 w-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">From Customers</p>
                  <p className="text-3xl font-semibold text-foreground">
                    {new Set(pendingDocuments.map(d => d.customerId)).size}
                  </p>
                </div>
                <Building2 className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Oldest Pending</p>
                  <p className="text-xl font-semibold text-foreground">
                    {pendingDocuments.length > 0
                      ? formatDate(
                          pendingDocuments
                            .sort((a, b) => new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime())[0]
                            .uploadedAt
                        )
                      : "None"
                    }
                  </p>
                </div>
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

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
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
            <SelectTrigger className="w-full sm:w-[160px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Newest First</SelectItem>
              <SelectItem value="customer">By Customer</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Review Queue */}
        {filteredDocuments.length > 0 ? (
          <div className="space-y-3">
            {filteredDocuments.map((doc, index) => (
              <Card key={doc.id} className="overflow-hidden">
                <div className="flex items-center">
                  <div className="w-1 self-stretch bg-amber-400" />
                  <CardContent className="flex-1 p-4">
                    <div className="flex flex-col gap-4">
                      {/* Document Info */}
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                          <Clock className="h-5 w-5 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <h3 className="font-medium text-foreground text-wrap break-words cursor-help">
                                {doc.requirement.name}
                              </h3>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{doc.requirement.name}</p>
                            </TooltipContent>
                          </Tooltip>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm text-muted-foreground mt-0.5">
                            <div className="flex items-center gap-2">
                              <Building2 className="h-3.5 w-3.5" />
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-wrap break-words cursor-help">{doc.customerName}</span>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>{doc.customerName}</p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-border hidden sm:inline">•</span>
                              <span className="shrink-0">{formatDateTime(doc.uploadedAt)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* File Info */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-muted-foreground shrink-0">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-wrap break-words cursor-help max-w-[200px] truncate sm:max-w-none sm:truncate-0">
                              {doc.fileName}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{doc.fileName}</p>
                          </TooltipContent>
                        </Tooltip>
                        <span className="shrink-0">{formatFileSize(doc.fileSize)}</span>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col sm:flex-row gap-2 shrink-0 min-w-0">
                        {/* Primary Actions Row */}
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setViewingDocument(doc)}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              if (doc.previewUrl) {
                                downloadDocument(doc.previewUrl, doc.fileName)
                              }
                            }}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </Button>
                        </div>

                        {/* Review Actions Row */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 bg-transparent"
                            onClick={() => {
                              setSelectedDocument(doc)
                              setReviewAction("approve")
                            }}
                          >
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-200 text-red-700 hover:bg-red-50 bg-transparent"
                            onClick={() => {
                              setSelectedDocument(doc)
                              setReviewAction("reject")
                            }}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-orange-200 text-orange-700 hover:bg-orange-50 bg-transparent"
                            onClick={() => {
                              setSelectedDocument(doc)
                              setReviewAction("clarification")
                            }}
                          >
                            <AlertCircle className="mr-2 h-4 w-4" />
                            Clarify
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-purple-200 text-purple-700 hover:bg-purple-50 bg-transparent"
                            onClick={() => {
                              setSelectedDocument(doc)
                              setReviewAction("defer")
                            }}
                          >
                            <PauseCircle className="mr-2 h-4 w-4" />
                            Defer
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-300 text-slate-700 hover:bg-slate-50 bg-transparent"
                            onClick={() => {
                              setSelectedDocument(doc)
                              setReviewAction("waive")
                            }}
                          >
                            <SkipForward className="mr-2 h-4 w-4" />
                            Waive
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">All Caught Up!</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    There are no documents pending review at the moment.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Review Action Dialog */}
        <Dialog 
          open={!!selectedDocument && !!reviewAction} 
          onOpenChange={() => {
            setSelectedDocument(null)
            setReviewAction(null)
            setReviewComment("")
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {reviewAction === "approve" && (
                  <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                )}
                {reviewAction === "reject" && (
                  <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                    <XCircle className="h-4 w-4 text-red-600" />
                  </div>
                )}
                {reviewAction === "clarification" && (
                  <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <AlertCircle className="h-4 w-4 text-orange-600" />
                  </div>
                )}
                {reviewAction === "defer" && (
                  <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <PauseCircle className="h-4 w-4 text-purple-600" />
                  </div>
                )}
                {reviewAction === "waive" && (
                  <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                    <SkipForward className="h-4 w-4 text-slate-600" />
                  </div>
                )}
                {getActionTitle()}
              </DialogTitle>
              <DialogDescription>
                {getActionDescription()}
              </DialogDescription>
            </DialogHeader>

            {selectedDocument && (
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Document</span>
                  <span className="font-medium text-foreground">{selectedDocument.requirement.name}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Customer</span>
                  <span className="font-medium text-foreground">{selectedDocument.customerName}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">File</span>
                  <span className="font-medium text-foreground">{selectedDocument.fileName}</span>
                </div>
              </div>
            )}

            {(reviewAction === "reject" || reviewAction === "clarification") && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  {reviewAction === "reject" ? "Reason for Rejection" : "Clarification Request"}
                  <span className="text-destructive ml-1">*</span>
                </label>
                <Textarea
                  placeholder={
                    reviewAction === "reject"
                      ? "Please explain why this document is being rejected..."
                      : "Please describe what additional information is needed..."
                  }
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={4}
                />
              </div>
            )}

            {reviewAction === "defer" && (
              <div className="space-y-4">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <PauseCircle className="h-5 w-5 text-purple-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-purple-800">What happens when you defer?</p>
                      <ul className="text-sm text-purple-700 mt-2 space-y-1 list-disc list-inside">
                        <li>Requirement moves to future collection phase</li>
                        <li>Flagged for follow-up in the system</li>
                        <li>Customer notified of deferral</li>
                        <li>Onboarding can proceed without this document</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Reason for Deferral (Optional)
                  </label>
                  <Textarea
                    placeholder="Provide a reason for deferring this requirement..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            )}

            {reviewAction === "waive" && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <SkipForward className="h-5 w-5 text-slate-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-800">What happens when you waive?</p>
                      <ul className="text-sm text-slate-700 mt-2 space-y-1 list-disc list-inside">
                        <li>Requirement marked as not needed</li>
                        <li>Treated as satisfied for onboarding purposes</li>
                        <li>Customer notified requirement is waived</li>
                        <li>Document no longer required</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Reason for Waiver (Optional)
                  </label>
                  <Textarea
                    placeholder="Provide a reason for waiving this requirement..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
            )}

            {reviewAction === "approve" && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  Comments (Optional)
                </label>
                <Textarea
                  placeholder="Add any notes for the customer..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                />
              </div>
            )}

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedDocument(null)
                  setReviewAction(null)
                  setReviewComment("")
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedDocument) {
                    generateEmailTemplate(selectedDocument, reviewAction!)
                    setShowEmailTemplate(true)
                  }
                }}
                disabled={
                  isProcessing ||
                  ((reviewAction === "reject" || reviewAction === "clarification") && !reviewComment.trim())
                }
                className={cn(
                  reviewAction === "approve" && "bg-emerald-600 hover:bg-emerald-700",
                  reviewAction === "reject" && "bg-red-600 hover:bg-red-700",
                  reviewAction === "clarification" && "bg-orange-600 hover:bg-orange-700",
                  reviewAction === "defer" && "bg-purple-600 hover:bg-purple-700",
                  reviewAction === "waive" && "bg-slate-600 hover:bg-slate-700"
                )}
              >
                {isProcessing ? "Processing..." : "Continue to Email"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Email Template Dialog */}
        <Dialog open={showEmailTemplate} onOpenChange={setShowEmailTemplate}>
          <DialogContent className="w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
            <DialogHeader className="flex-shrink-0">
              <DialogTitle>Email Notification</DialogTitle>
              <DialogDescription>
                Review and send this email to inform the customer about the document decision.
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 flex flex-col gap-4 min-h-0 overflow-hidden">
              <div className="flex-shrink-0 space-y-2">
                <Label htmlFor="email-subject">Subject</Label>
                <Input
                  id="email-subject"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                />
              </div>

              <div className="flex-1 flex flex-col min-h-0 space-y-2">
                <Label htmlFor="email-body">Message</Label>
                <Textarea
                  id="email-body"
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="flex-1 resize-none min-h-[300px]"
                />
              </div>
            </div>

            <DialogFooter className="flex-shrink-0">
              <Button
                variant="outline"
                onClick={() => {
                  setShowEmailTemplate(false)
                  setEmailSubject("")
                  setEmailBody("")
                  setSelectedDocument(null)
                  setReviewAction(null)
                  setReviewComment("")
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  setIsProcessing(true)
                  // Simulate email sending and action processing
                  await new Promise(resolve => setTimeout(resolve, 2000))
                  setIsProcessing(false)

                  // Show success message
                  alert(`${getActionTitle()} completed and email sent successfully to the customer.`)

                  // Close dialogs and reset state
                  setShowEmailTemplate(false)
                  setEmailSubject("")
                  setEmailBody("")
                  setSelectedDocument(null)
                  setReviewAction(null)
                  setReviewComment("")
                }}
                disabled={isProcessing}
                className={cn(
                  reviewAction === "approve" && "bg-emerald-600 hover:bg-emerald-700",
                  reviewAction === "reject" && "bg-red-600 hover:bg-red-700",
                  reviewAction === "clarification" && "bg-orange-600 hover:bg-orange-700",
                  reviewAction === "defer" && "bg-purple-600 hover:bg-purple-700",
                  reviewAction === "waive" && "bg-slate-600 hover:bg-slate-700"
                )}
              >
                {isProcessing ? "Processing..." : `${getActionTitle()} and Send Mail`}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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
