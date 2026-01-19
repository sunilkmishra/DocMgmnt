"use client"

import { useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { TooltipProvider, Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import {
  FileText,
  Download,
  Upload,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  History,
  Send,
  User,
  Building2,
  Shield,
  PauseCircle,
  SkipForward,
  CalendarClock,
  Eye,
  File,
  Calendar,
  HardDrive,
  UserCircle,
  Tag,
  Globe,
  Briefcase,
  Info,
} from "lucide-react"
import { DocumentViewer } from "@/components/document-viewer"
import {
  type DocumentRequirement,
  type UploadedDocument,
  type UserRole,
  type DocumentComment,
  getStatusColor,
  getStatusLabel,
  formatDate,
  formatDateTime,
  formatFileSize,
  downloadDocument,
  getClarificationComment,
} from "@/lib/mock-data"

interface DocumentWithRequirement extends UploadedDocument {
  requirement: DocumentRequirement
}

interface DocumentDetailSheetProps {
  document: DocumentWithRequirement | null
  isOpen: boolean
  onClose: () => void
  userRole: UserRole
  onApprove?: () => void
  onReject?: () => void
  onRequestClarification?: () => void
  onDefer?: () => void
  onWaive?: () => void
}

export function DocumentDetailSheet({
  document,
  isOpen,
  onClose,
  userRole,
  onApprove,
  onReject,
  onRequestClarification,
  onDefer,
  onWaive,
}: DocumentDetailSheetProps) {
  const [newComment, setNewComment] = useState("")
  const [activeTab, setActiveTab] = useState<"details" | "comments" | "history">("details")
  const [isViewerOpen, setIsViewerOpen] = useState(false)

  if (!document) return null

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "customer":
        return Building2
      case "relationship_manager":
        return User
      case "analyst":
        return Shield
      default:
        return User
    }
  }

  const getRoleColor = (role: UserRole) => {
    switch (role) {
      case "customer":
        return "bg-blue-100 text-blue-700"
      case "relationship_manager":
        return "bg-emerald-100 text-emerald-700"
      case "analyst":
        return "bg-amber-100 text-amber-700"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getStatusIcon = () => {
    switch (document.status) {
      case "approved":
        return <CheckCircle2 className="h-5 w-5" />
      case "rejected":
        return <XCircle className="h-5 w-5" />
      case "clarification_requested":
        return <AlertCircle className="h-5 w-5" />
      case "pending_approval":
        return <Clock className="h-5 w-5" />
      case "deferred":
        return <PauseCircle className="h-5 w-5" />
      case "waived":
        return <SkipForward className="h-5 w-5" />
      default:
        return <FileText className="h-5 w-5" />
    }
  }

  const getStatusBgColor = () => {
    switch (document.status) {
      case "approved":
        return "from-emerald-500 to-emerald-600"
      case "rejected":
        return "from-red-500 to-red-600"
      case "clarification_requested":
        return "from-orange-500 to-orange-600"
      case "pending_approval":
        return "from-amber-500 to-amber-600"
      case "deferred":
        return "from-purple-500 to-purple-600"
      case "waived":
        return "from-slate-500 to-slate-600"
      default:
        return "from-primary to-primary/80"
    }
  }

  const handleAddComment = () => {
    if (!newComment.trim()) return
    console.log("Adding comment:", newComment)
    setNewComment("")
  }

  return (
    <>
      <TooltipProvider>
        <Sheet open={isOpen} onOpenChange={onClose}>
          <SheetContent className="w-full sm:max-w-xl p-0 flex flex-col">
            {/* Header with gradient background */}
            <div className={cn("bg-gradient-to-br text-white p-6", getStatusBgColor())}>
              <SheetHeader className="text-left">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-white/80 text-sm mb-1">
                      <span>{document.requirement.category}</span>
                    </div>
                    <SheetTitle className="text-xl font-semibold text-white">
                      {document.requirement.name}
                    </SheetTitle>
                  </div>
                  <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1.5">
                    {getStatusIcon()}
                    <span className="text-sm font-medium">{getStatusLabel(document.status)}</span>
                  </div>
                </div>
                
                {/* Quick info row */}
                <div className="flex items-center gap-4 mt-4 text-sm text-white/90">
                  <div className="flex items-center gap-1.5">
                    <File className="h-4 w-4" />
                    <span>v{document.version}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(document.uploadedAt)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <HardDrive className="h-4 w-4" />
                    <span>{formatFileSize(document.fileSize)}</span>
                  </div>
                </div>
              </SheetHeader>

              {/* Quick Actions */}
              <div className="flex gap-2 mt-4">
                <Button 
                  size="sm"
                  variant="secondary"
                  className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0"
                  onClick={() => setIsViewerOpen(true)}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  View
                </Button>
                <Button 
                  size="sm"
                  variant="secondary"
                  className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0"
                  onClick={() => {
                    if (document.previewUrl) {
                      downloadDocument(document.previewUrl, document.fileName)
                    }
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
                {(userRole === "customer" || userRole === "relationship_manager") && 
                 (document.status === "clarification_requested" || document.status === "rejected") && (
                  <Button 
                    size="sm"
                    className="flex-1 bg-white text-primary hover:bg-white/90"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Re-upload
                  </Button>
                )}
              </div>

              {/* Clarification Alert */}
              {document.status === "clarification_requested" && (
                <div className="mt-4 bg-white/10 backdrop-blur-sm rounded-lg p-3">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">Clarification Requested</p>
                      <p className="text-xs text-white/80 mt-0.5">{getClarificationComment(document)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border bg-card">
              {[
                { id: "details", label: "Details", icon: Info },
                { id: "comments", label: "Comments", icon: MessageSquare, count: document.comments.length },
                { id: "history", label: "History", icon: History },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={cn(
                    "flex-1 px-4 py-3 text-sm font-medium transition-colors flex items-center justify-center gap-2",
                    activeTab === tab.id
                      ? "text-primary border-b-2 border-primary bg-primary/5"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={cn(
                      "text-xs px-1.5 py-0.5 rounded-full",
                      activeTab === tab.id 
                        ? "bg-primary text-primary-foreground" 
                        : "bg-muted text-muted-foreground"
                    )}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === "details" && (
                <div className="space-y-6">
                  {/* File Information - Compact Grid */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <File className="h-4 w-4 text-muted-foreground" />
                      File Information
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-muted/40 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">File Name</p>
                        <p className="text-sm font-medium text-foreground truncate" title={document.fileName}>
                          {document.fileName}
                        </p>
                      </div>
                      <div className="bg-muted/40 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">File Size</p>
                        <p className="text-sm font-medium text-foreground">
                          {formatFileSize(document.fileSize)}
                        </p>
                      </div>
                      <div className="bg-muted/40 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Uploaded</p>
                        <p className="text-sm font-medium text-foreground">
                          {formatDateTime(document.uploadedAt)}
                        </p>
                      </div>
                      <div className="bg-muted/40 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">Uploaded By</p>
                        <div className="flex items-center gap-1.5">
                          <UserCircle className="h-4 w-4 text-muted-foreground" />
                          <p className="text-sm font-medium text-foreground">{document.uploadedBy}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Document Metadata */}
                  {document.metadata && (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Tag className="h-4 w-4 text-muted-foreground" />
                        Document Metadata
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between py-2 border-b border-border">
                          <span className="text-sm text-muted-foreground">Document Name</span>
                          <span className="text-sm font-medium text-foreground">{document.metadata.name}</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b border-border">
                          <span className="text-sm text-muted-foreground">Document Type</span>
                          <Badge variant="secondary">{document.metadata.documentType}</Badge>
                        </div>
                        {document.metadata.businessAccessLayer && (
                          <div className="flex items-center justify-between py-2 border-b border-border">
                            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                              <Briefcase className="h-3.5 w-3.5" />
                              Business Access
                            </span>
                            <span className="text-sm font-medium text-foreground">{document.metadata.businessAccessLayer}</span>
                          </div>
                        )}
                        {document.metadata.geographicAccessLayer && (
                          <div className="flex items-center justify-between py-2 border-b border-border">
                            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                              <Globe className="h-3.5 w-3.5" />
                              Geographic Access
                            </span>
                            <span className="text-sm font-medium text-foreground">{document.metadata.geographicAccessLayer}</span>
                          </div>
                        )}
                        {document.metadata.expiryDate && (
                          <div className="flex items-center justify-between py-2 border-b border-border">
                            <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5" />
                              Expiry Date
                            </span>
                            <span className="text-sm font-medium text-foreground">{formatDate(document.metadata.expiryDate)}</span>
                          </div>
                        )}
                        {document.metadata.comments && (
                          <div className="py-2">
                            <span className="text-sm text-muted-foreground block mb-1">Notes</span>
                            <p className="text-sm text-foreground bg-muted/40 rounded-lg p-2">
                              {document.metadata.comments}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Requirements */}
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Info className="h-4 w-4 text-muted-foreground" />
                      Requirements
                    </h4>
                    <div className="bg-muted/40 rounded-lg p-4">
                      <p className="text-sm text-muted-foreground mb-3">
                        {document.requirement.description}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <div className="bg-background rounded px-2 py-1 text-xs">
                          <span className="text-muted-foreground">Formats: </span>
                          <span className="font-medium">{document.requirement.acceptedFormats.map(f => f.toUpperCase()).join(", ")}</span>
                        </div>
                        <div className="bg-background rounded px-2 py-1 text-xs">
                          <span className="text-muted-foreground">Max Size: </span>
                          <span className="font-medium">{document.requirement.maxSizeMB}MB</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Analyst Actions */}
                  {userRole === "analyst" && document.status === "pending_approval" && (
                    <div className="bg-muted/40 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-foreground mb-3">Review Actions</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 bg-transparent"
                          onClick={onApprove}
                        >
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          className="border-red-200 text-red-700 hover:bg-red-50 bg-transparent"
                          onClick={onReject}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        className="w-full mt-2 border-orange-200 text-orange-700 hover:bg-orange-50 bg-transparent"
                        onClick={onRequestClarification}
                      >
                        <AlertCircle className="mr-2 h-4 w-4" />
                        Request Clarification
                      </Button>
                    </div>
                  )}

                  {/* Defer/Waive Actions */}
                  {(userRole === "relationship_manager" || userRole === "analyst") && 
                   document.status !== "approved" && 
                   document.status !== "deferred" && 
                   document.status !== "waived" && (
                    <div className="bg-muted/40 rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-foreground mb-2">Requirement Actions</h4>
                      <p className="text-xs text-muted-foreground mb-3">
                        Defer or waive if document cannot be provided or is not needed.
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-purple-200 text-purple-700 hover:bg-purple-50 bg-transparent"
                          onClick={onDefer}
                        >
                          <PauseCircle className="mr-2 h-4 w-4" />
                          Defer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-slate-300 text-slate-700 hover:bg-slate-50 bg-transparent"
                          onClick={onWaive}
                        >
                          <SkipForward className="mr-2 h-4 w-4" />
                          Waive
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Deferred/Waived Status */}
                  {(document.status === "deferred" || document.status === "waived") && (
                    <div className={cn(
                      "rounded-lg p-4",
                      document.status === "deferred" ? "bg-purple-50 border border-purple-200" : "bg-slate-50 border border-slate-200"
                    )}>
                      <div className="flex items-center gap-2 mb-2">
                        {document.status === "deferred" ? (
                          <PauseCircle className="h-5 w-5 text-purple-600" />
                        ) : (
                          <SkipForward className="h-5 w-5 text-slate-600" />
                        )}
                        <h4 className={cn(
                          "text-sm font-semibold",
                          document.status === "deferred" ? "text-purple-800" : "text-slate-800"
                        )}>
                          {document.status === "deferred" ? "Requirement Deferred" : "Requirement Waived"}
                        </h4>
                      </div>
                      <p className={cn(
                        "text-sm",
                        document.status === "deferred" ? "text-purple-700" : "text-slate-700"
                      )}>
                        {document.status === "deferred" 
                          ? "Deferred to future collection phase. Flagged for follow-up."
                          : "Waived and treated as satisfied."
                        }
                      </p>
                      {(userRole === "relationship_manager" || userRole === "analyst") && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3 bg-transparent"
                        >
                          <CalendarClock className="mr-2 h-3 w-3" />
                          Reinstate Requirement
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "comments" && (
                <div className="space-y-4">
                  {document.comments.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <MessageSquare className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium text-foreground">No comments yet</p>
                      <p className="text-xs text-muted-foreground mt-1">Be the first to add a comment</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {document.comments.map((comment) => {
                        const RoleIcon = getRoleIcon(comment.userRole)
                        return (
                          <div key={comment.id} className="flex gap-3">
                            <Avatar className="h-9 w-9 shrink-0">
                              <AvatarFallback className={getRoleColor(comment.userRole)}>
                                <RoleIcon className="h-4 w-4" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-muted/40 rounded-lg p-3">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium text-foreground">
                                  {comment.userName}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDateTime(comment.createdAt)}
                                </span>
                              </div>
                              <p className="text-sm text-foreground">
                                {comment.content}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Add Comment */}
                  <div className="pt-4 border-t border-border">
                    <Textarea
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={3}
                      className="resize-none"
                    />
                    <div className="mt-3 flex justify-end">
                      <Button onClick={handleAddComment} disabled={!newComment.trim()} size="sm">
                        <Send className="mr-2 h-4 w-4" />
                        Send Comment
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "history" && (
                <div className="space-y-4">
                  {document.statusHistory.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <History className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium text-foreground">No history available</p>
                      <p className="text-xs text-muted-foreground mt-1">Status changes will appear here</p>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="absolute left-[18px] top-3 bottom-3 w-0.5 bg-border" />
                      <div className="space-y-4">
                        {document.statusHistory.map((change, index) => (
                          <div key={index} className="relative flex gap-4">
                            <div className={cn(
                              "h-9 w-9 rounded-full flex items-center justify-center shrink-0 z-10",
                              change.status === "approved" ? "bg-emerald-100" :
                              change.status === "rejected" ? "bg-red-100" :
                              change.status === "clarification_requested" ? "bg-orange-100" :
                              change.status === "pending_approval" ? "bg-amber-100" :
                              change.status === "deferred" ? "bg-purple-100" :
                              change.status === "waived" ? "bg-slate-100" :
                              "bg-muted"
                            )}>
                              {change.status === "approved" ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              ) : change.status === "rejected" ? (
                                <XCircle className="h-4 w-4 text-red-600" />
                              ) : change.status === "clarification_requested" ? (
                                <AlertCircle className="h-4 w-4 text-orange-600" />
                              ) : change.status === "pending_approval" ? (
                                <Clock className="h-4 w-4 text-amber-600" />
                              ) : change.status === "deferred" ? (
                                <PauseCircle className="h-4 w-4 text-purple-600" />
                              ) : change.status === "waived" ? (
                                <SkipForward className="h-4 w-4 text-slate-600" />
                              ) : (
                                <FileText className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                            <div className="flex-1 pb-4">
                              <Badge className={getStatusColor(change.status)} variant="secondary">
                                {getStatusLabel(change.status)}
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1.5">
                                {change.changedBy} • {formatDateTime(change.changedAt)}
                              </p>
                              {change.reason && (
                                <p className="text-sm text-foreground mt-2 bg-muted/40 rounded-lg p-2">
                                  {change.reason}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </TooltipProvider>

      {/* Document Viewer */}
      <DocumentViewer
        document={document}
        isOpen={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
      />
    </>
  )
}
