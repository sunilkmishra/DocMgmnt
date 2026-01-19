"use client"

import React from "react"
import { Suspense } from "react"

import { useState, useCallback, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
  Upload,
  FileText,
  FileSpreadsheet,
  FileImage,
  File,
  X,
  Check,
  Cloud,
  Loader2,
  Info,
  CalendarIcon,
} from "lucide-react"
import {
  type DocumentRequirement,
  type UserRole,
  type DocumentMetadata,
  documentRequirements,
  sampleCustomers,
  formatFileSize,
  getStatusColor,
  getStatusLabel,
  documentTypeOptions,
  businessAccessLayers,
  geographicAccessLayers,
} from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import { format } from "date-fns"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
}

interface QueuedFile {
  id: string
  file: File
  requirementId: string
  status: "pending" | "uploading" | "success" | "error"
  progress: number
  error?: string
  metadata?: DocumentMetadata
}

const getFileIcon = (type: string) => {
  if (type.includes("pdf")) return FileText
  if (type.includes("spreadsheet") || type.includes("excel") || type.includes("xlsx") || type.includes("xls")) return FileSpreadsheet
  if (type.includes("image") || type.includes("jpg") || type.includes("png") || type.includes("jpeg")) return FileImage
  return File
}

const getAcceptedFormatsString = (formats: string[]) => {
  return formats.map(f => `.${f}`).join(", ")
}

const Loading = () => null

export default function UploadPage() {
  const searchParams = useSearchParams()
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [selectedRequirement, setSelectedRequirement] = useState<DocumentRequirement | null>(null)
  const [selectedCustomer, setSelectedCustomer] = useState<string>("")
  const [dragActive, setDragActive] = useState(false)
  const [uploadQueue, setUploadQueue] = useState<QueuedFile[]>([])
  const [showSuccessDialog, setShowSuccessDialog] = useState(false)
  const [showMetadataDialog, setShowMetadataDialog] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  
  // Metadata form state
  const [metadataForm, setMetadataForm] = useState<DocumentMetadata>({
    name: "",
    documentType: "",
    businessAccessLayer: "",
    geographicAccessLayer: "",
    expiryDate: "",
    comments: "",
  })
  const [expiryDate, setExpiryDate] = useState<Date | undefined>(undefined)

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser)
      setUser(parsedUser)
      // Set default customer for customers
      if (parsedUser.role === "customer") {
        const customer = sampleCustomers.find(c => c.contactEmail === parsedUser.email)
        if (customer) setSelectedCustomer(customer.id)
      }
    }
  }, [])

  // Pre-select requirement from URL query parameter
  useEffect(() => {
    const requirementId = searchParams.get("requirement")
    if (requirementId) {
      const requirement = documentRequirements.find(r => r.id === requirementId)
      if (requirement) {
        setSelectedRequirement(requirement)
      }
    }
  }, [searchParams])

  // Get customer's existing documents for the selected requirement
  const getExistingDocument = (requirementId: string) => {
    if (!selectedCustomer) return null
    const customer = sampleCustomers.find(c => c.id === selectedCustomer)
    return customer?.documents.find(d => d.requirementId === requirementId)
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const validateFile = (file: File, requirement: DocumentRequirement): string | null => {
    const extension = file.name.split(".").pop()?.toLowerCase()
    if (!extension || !requirement.acceptedFormats.includes(extension)) {
      return `Invalid file type. Accepted formats: ${requirement.acceptedFormats.join(", ")}`
    }
    if (file.size > requirement.maxSizeMB * 1024 * 1024) {
      return `File too large. Maximum size: ${requirement.maxSizeMB}MB`
    }
    return null
  }

  const openMetadataDialog = (file: File) => {
    setPendingFile(file)
    // Pre-fill with requirement name
    setMetadataForm({
      name: selectedRequirement?.name || file.name.split(".")[0],
      documentType: "",
      businessAccessLayer: "",
      geographicAccessLayer: "",
      expiryDate: "",
      comments: "",
    })
    setExpiryDate(undefined)
    setShowMetadataDialog(true)
  }

  const handleMetadataSubmit = () => {
    if (!pendingFile || !selectedRequirement) return

    const error = validateFile(pendingFile, selectedRequirement)
    const metadata: DocumentMetadata = {
      ...metadataForm,
      expiryDate: expiryDate ? format(expiryDate, "dd/MM/yyyy") : undefined,
    }

    const newFile: QueuedFile = {
      id: `${Date.now()}-${pendingFile.name}`,
      file: pendingFile,
      requirementId: selectedRequirement.id,
      status: error ? "error" : "pending",
      progress: 0,
      error: error || undefined,
      metadata,
    }

    setUploadQueue(prev => [...prev, newFile])
    setShowMetadataDialog(false)
    setPendingFile(null)
    setMetadataForm({
      name: "",
      documentType: "",
      businessAccessLayer: "",
      geographicAccessLayer: "",
      expiryDate: "",
      comments: "",
    })
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (!selectedRequirement) return

    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      openMetadataDialog(files[0])
    }
  }, [selectedRequirement])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedRequirement || !e.target.files) return

    const files = Array.from(e.target.files)
    if (files.length > 0) {
      openMetadataDialog(files[0])
    }
    e.target.value = ""
  }

  const removeFromQueue = (id: string) => {
    setUploadQueue(prev => prev.filter(f => f.id !== id))
  }

  const simulateUpload = async () => {
    const pendingFiles = uploadQueue.filter(f => f.status === "pending")
    
    for (const file of pendingFiles) {
      setUploadQueue(prev =>
        prev.map(f => f.id === file.id ? { ...f, status: "uploading" } : f)
      )

      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 10) {
        await new Promise(resolve => setTimeout(resolve, 100))
        setUploadQueue(prev =>
          prev.map(f => f.id === file.id ? { ...f, progress } : f)
        )
      }

      setUploadQueue(prev =>
        prev.map(f => f.id === file.id ? { ...f, status: "success", progress: 100 } : f)
      )
    }

    if (pendingFiles.length > 0) {
      setShowSuccessDialog(true)
    }
  }

  const resetUpload = () => {
    setUploadQueue([])
    setSelectedRequirement(null)
    setShowSuccessDialog(false)
  }

  const pendingUploads = uploadQueue.filter(f => f.status === "pending").length
  const completedUploads = uploadQueue.filter(f => f.status === "success").length

  // Group requirements by category
  const groupedRequirements = documentRequirements.reduce((acc, req) => {
    if (!acc[req.category]) acc[req.category] = []
    acc[req.category].push(req)
    return acc
  }, {} as Record<string, DocumentRequirement[]>)

  if (!user) return null

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-foreground">Upload Documents</h1>
        <p className="text-muted-foreground">
          {user.role === "customer" 
            ? "Upload your required onboarding documents"
            : "Upload documents on behalf of customers"
          }
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Panel - Document Selection */}
        <div className="lg:col-span-1 space-y-6">
          {/* Customer Selection (for RM only) */}
          {user.role === "relationship_manager" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Select Customer</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {sampleCustomers.map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.companyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          )}

          {/* Document Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Document Type</CardTitle>
              <CardDescription>Select the document you want to upload</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(groupedRequirements).map(([category, requirements]) => (
                <div key={category}>
                  <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                    {category}
                  </h4>
                  <div className="space-y-1">
                    {requirements.map(req => {
                      const existingDoc = getExistingDocument(req.id)
                      const isSelected = selectedRequirement?.id === req.id
                      
                      return (
                        <button
                          key={req.id}
                          onClick={() => setSelectedRequirement(req)}
                          className={cn(
                            "w-full text-left px-3 py-2.5 rounded-lg transition-colors text-sm",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={cn(
                              "truncate",
                              isSelected ? "text-primary-foreground" : "text-foreground"
                            )}>
                              {req.name}
                            </span>
                            {existingDoc && (
                              <Badge 
                                variant="secondary" 
                                className={cn(
                                  "text-xs shrink-0",
                                  isSelected ? "bg-primary-foreground/20 text-primary-foreground" : getStatusColor(existingDoc.status)
                                )}
                              >
                                {getStatusLabel(existingDoc.status)}
                              </Badge>
                            )}
                            {req.required && !existingDoc && (
                              <span className={cn(
                                "text-xs",
                                isSelected ? "text-primary-foreground/70" : "text-muted-foreground"
                              )}>
                                Required
                              </span>
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Upload Area */}
        <div className="lg:col-span-2 space-y-6">
          {selectedRequirement ? (
            <>
              {/* Document Info */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{selectedRequirement.name}</CardTitle>
                      <CardDescription className="mt-1">{selectedRequirement.description}</CardDescription>
                    </div>
                    {selectedRequirement.required && (
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                        Required
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Info className="h-4 w-4" />
                      <span>Accepted: {selectedRequirement.acceptedFormats.map(f => f.toUpperCase()).join(", ")}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Cloud className="h-4 w-4" />
                      <span>Max size: {selectedRequirement.maxSizeMB}MB</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Upload Zone */}
              <Card>
                <CardContent className="p-6">
                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={cn(
                      "border-2 border-dashed rounded-xl p-8 text-center transition-colors",
                      dragActive
                        ? "border-accent bg-accent/5"
                        : "border-border hover:border-accent/50"
                    )}
                  >
                    <div className="flex flex-col items-center gap-4">
                      <div className={cn(
                        "h-16 w-16 rounded-full flex items-center justify-center transition-colors",
                        dragActive ? "bg-accent/20" : "bg-muted"
                      )}>
                        <Upload className={cn(
                          "h-8 w-8",
                          dragActive ? "text-accent" : "text-muted-foreground"
                        )} />
                      </div>
                      <div>
                        <p className="text-lg font-medium text-foreground">
                          {dragActive ? "Drop your file here" : "Drag and drop your file here"}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          or click to browse from your computer
                        </p>
                      </div>
                      <label htmlFor="file-upload">
                        <Input
                          id="file-upload"
                          type="file"
                          className="hidden"
                          onChange={handleFileSelect}
                          accept={getAcceptedFormatsString(selectedRequirement.acceptedFormats)}
                        />
                        <Button variant="outline" className="cursor-pointer bg-transparent" asChild>
                          <span>Browse Files</span>
                        </Button>
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Upload Queue */}
              {uploadQueue.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Upload Queue</CardTitle>
                    <CardDescription>
                      {completedUploads} of {uploadQueue.length} files uploaded
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {uploadQueue.map(item => {
                      const FileIcon = getFileIcon(item.file.type)
                      
                      return (
                        <div
                          key={item.id}
                          className={cn(
                            "flex items-start gap-3 p-4 rounded-lg",
                            item.status === "error" ? "bg-red-50" : "bg-muted/50"
                          )}
                        >
                          <div className={cn(
                            "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                            item.status === "error" ? "bg-red-100" : "bg-card"
                          )}>
                            <FileIcon className={cn(
                              "h-5 w-5",
                              item.status === "error" ? "text-red-600" : "text-muted-foreground"
                            )} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {item.metadata?.name || item.file.name}
                            </p>
                            <div className="flex items-center gap-2 flex-wrap mt-1">
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(item.file.size)}
                              </p>
                              {item.metadata?.documentType && (
                                <Badge variant="secondary" className="text-xs">
                                  {item.metadata.documentType}
                                </Badge>
                              )}
                              {item.metadata?.expiryDate && (
                                <span className="text-xs text-muted-foreground">
                                  Expires: {item.metadata.expiryDate}
                                </span>
                              )}
                              {item.status === "uploading" && (
                                <span className="text-xs text-accent">{item.progress}%</span>
                              )}
                              {item.status === "error" && (
                                <span className="text-xs text-red-600">{item.error}</span>
                              )}
                            </div>
                            {item.metadata?.businessAccessLayer && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Access: {item.metadata.businessAccessLayer}
                                {item.metadata.geographicAccessLayer && ` • ${item.metadata.geographicAccessLayer}`}
                              </p>
                            )}
                            {item.status === "uploading" && (
                              <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-accent transition-all duration-300"
                                  style={{ width: `${item.progress}%` }}
                                />
                              </div>
                            )}
                          </div>
                          <div className="shrink-0">
                            {item.status === "pending" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => removeFromQueue(item.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                            {item.status === "uploading" && (
                              <Loader2 className="h-5 w-5 text-accent animate-spin" />
                            )}
                            {item.status === "success" && (
                              <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center">
                                <Check className="h-4 w-4 text-emerald-600" />
                              </div>
                            )}
                            {item.status === "error" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-600"
                                onClick={() => removeFromQueue(item.id)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Submit Button */}
              <div className="flex items-center justify-between">
                <Button variant="outline" onClick={resetUpload} className="bg-transparent">
                  Cancel
                </Button>
                <Button
                  onClick={simulateUpload}
                  disabled={pendingUploads === 0}
                  className="min-w-[150px]"
                >
                  {pendingUploads > 0 ? (
                    <>Upload {pendingUploads} {pendingUploads === 1 ? "File" : "Files"}</>
                  ) : (
                    "No Files to Upload"
                  )}
                </Button>
              </div>
            </>
          ) : (
            <Card className="lg:col-span-2">
              <CardContent className="p-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-foreground">Select a Document Type</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Choose a document type from the list to start uploading
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Metadata Dialog */}
      <Dialog open={showMetadataDialog} onOpenChange={setShowMetadataDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Document Upload</DialogTitle>
            <DialogDescription>
              {selectedRequirement?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="doc-name">
                  Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="doc-name"
                  value={metadataForm.name}
                  onChange={(e) => setMetadataForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter document name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc-type">
                  Document Type <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={metadataForm.documentType}
                  onValueChange={(value) => setMetadataForm(prev => ({ ...prev, documentType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {documentTypeOptions.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="business-access">Business Related Access Layers</Label>
                <Select
                  value={metadataForm.businessAccessLayer}
                  onValueChange={(value) => setMetadataForm(prev => ({ ...prev, businessAccessLayer: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="- select value -" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessAccessLayers.map(layer => (
                      <SelectItem key={layer} value={layer}>{layer}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="geo-access">Geographic Access Layer</Label>
                <Select
                  value={metadataForm.geographicAccessLayer}
                  onValueChange={(value) => setMetadataForm(prev => ({ ...prev, geographicAccessLayer: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="- select value -" />
                  </SelectTrigger>
                  <SelectContent>
                    {geographicAccessLayers.map(layer => (
                      <SelectItem key={layer} value={layer}>{layer}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Document Expiry Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal bg-transparent",
                        !expiryDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expiryDate ? format(expiryDate, "dd/MM/yyyy") : "dd/mm/yyyy"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={expiryDate}
                      onSelect={setExpiryDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="comments">Comments</Label>
                <Input
                  id="comments"
                  value={metadataForm.comments}
                  onChange={(e) => setMetadataForm(prev => ({ ...prev, comments: e.target.value }))}
                  placeholder="Add comments..."
                />
              </div>
            </div>
            {pendingFile && (
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg mt-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{pendingFile.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(pendingFile.size)}</p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowMetadataDialog(false)
                setPendingFile(null)
              }}
              className="bg-transparent"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleMetadataSubmit}
              disabled={!metadataForm.name || !metadataForm.documentType}
            >
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Check className="h-5 w-5 text-emerald-600" />
              </div>
              Upload Successful
            </DialogTitle>
            <DialogDescription>
              Your document has been uploaded successfully and is now pending review. You will be notified once it has been processed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={resetUpload} className="bg-transparent">
              Upload Another
            </Button>
            <Button onClick={() => {
              setShowSuccessDialog(false)
              window.location.href = "/dashboard/documents"
            }}>
              View My Documents
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export const unstable_settings = {
  suspense: true,
}
