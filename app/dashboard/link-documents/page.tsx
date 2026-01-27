"use client"

import React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  FileText,
  FileSpreadsheet,
  FileImage,
  File,
  Link,
  Unlink,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  Upload,
  Save,
  Eye,
} from "lucide-react"
import {
  type DocumentRequirement,
  type UserRole,
  type DocumentMetadata,
  documentRequirements,
  sampleCustomers,
  formatFileSize,
} from "@/lib/mock-data"
import { cn } from "@/lib/utils"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
}

interface LinkedDocument {
  uploadedDocId: string
  requirementId: string
  metadata: DocumentMetadata
}

const getFileIcon = (type: string) => {
  if (type.includes("pdf")) return FileText
  if (type.includes("spreadsheet") || type.includes("excel") || type.includes("xlsx") || type.includes("xls")) return FileSpreadsheet
  if (type.includes("image") || type.includes("jpg") || type.includes("png") || type.includes("jpeg")) return FileImage
  return File
}

export default function LinkDocumentsPage() {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [selectedCustomer, setSelectedCustomer] = useState<string>("")
  const [selectedRequirement, setSelectedRequirement] = useState<DocumentRequirement | null>(null)
  const [entityDocuments, setEntityDocuments] = useState<any[]>([])
  const [linkedDocuments, setLinkedDocuments] = useState<LinkedDocument[]>([])
  const [availableDocuments, setAvailableDocuments] = useState<any[]>([])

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

  // Load entity-level documents for the selected customer
  useEffect(() => {
    if (!selectedCustomer) return

    const customer = sampleCustomers.find(c => c.id === selectedCustomer)
    if (customer) {
      // Filter documents that were uploaded as entity-level (have requirementId = "entity-upload")
      const entityDocs = customer.documents.filter(doc => doc.requirementId === "entity-upload")
      setEntityDocuments(entityDocs)

      // Get already linked documents
      const linked = customer.documents.filter(doc => doc.requirementId !== "entity-upload")
      setLinkedDocuments(linked.map(doc => ({
        uploadedDocId: doc.id,
        requirementId: doc.requirementId,
        metadata: doc.metadata || {
          name: "",
          documentType: "",
          businessAccessLayer: "",
          geographicAccessLayer: "",
          expiryDate: "",
          comments: ""
        }
      })))

      // Available documents are those not yet linked to requirements
      const linkedIds = linked.map(doc => doc.id)
      const available = entityDocs.filter(doc => !linkedIds.includes(doc.id))
      setAvailableDocuments(available)
    }
  }, [selectedCustomer])

  const handleLinkDocument = (uploadedDocId: string, requirementId: string) => {
    // Add to linked documents
    const doc = entityDocuments.find(d => d.id === uploadedDocId)
    if (doc) {
      const newLink: LinkedDocument = {
        uploadedDocId,
        requirementId,
        metadata: {
          ...doc.metadata,
          documentType: documentRequirements.find(r => r.id === requirementId)?.name || "",
        }
      }
      setLinkedDocuments(prev => [...prev, newLink])

      // Remove from available documents
      setAvailableDocuments(prev => prev.filter(d => d.id !== uploadedDocId))
    }
  }

  const handleUnlinkDocument = (uploadedDocId: string) => {
    // Remove from linked documents
    setLinkedDocuments(prev => prev.filter(link => link.uploadedDocId !== uploadedDocId))

    // Add back to available documents
    const doc = entityDocuments.find(d => d.id === uploadedDocId)
    if (doc) {
      setAvailableDocuments(prev => [...prev, doc])
    }
  }

  const saveLinks = () => {
    // Here you would typically save the links to a backend
    // For now, we'll just show a success message
    alert("Document links saved successfully!")
  }

  const previewDocument = (doc: any) => {
    if (doc.previewUrl) {
      window.open(doc.previewUrl, '_blank')
    } else {
      alert("Preview not available for this document type")
    }
  }

  const getRequirementLinks = (requirementId: string) => {
    return linkedDocuments.filter(link => link.requirementId === requirementId)
  }

  if (!user) return null

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-foreground">Link Documents</h1>
        <p className="text-muted-foreground">
          Link entity-level uploaded documents to specific requirement types
        </p>
      </div>

      {/* Customer Selection (for RM and Analyst) */}
      {(user.role === "relationship_manager" || user.role === "analyst") && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Select Customer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="customer-select">Customer</Label>
                <select
                  id="customer-select"
                  value={selectedCustomer}
                  onChange={(e) => setSelectedCustomer(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="">Select a customer</option>
                  {sampleCustomers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.companyName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedCustomer && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Panel - Required Documents */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Required Documents
                </CardTitle>
                <CardDescription>
                  Document types that need to be linked with uploaded files
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {documentRequirements.map(req => {
                  const linkedCount = getRequirementLinks(req.id).length
                  const hasLinks = linkedCount > 0

                  return (
                    <div
                      key={req.id}
                      className={cn(
                        "p-4 border rounded-lg transition-colors",
                        selectedRequirement?.id === req.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      )}
                      onClick={() => setSelectedRequirement(req)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-foreground">{req.name}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{req.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            {req.required && (
                              <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                                Required
                              </Badge>
                            )}
                            {hasLinks && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                {linkedCount} linked
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {hasLinks && (
                        <div className="mt-3 space-y-2">
                          <Separator />
                          <div className="text-xs text-muted-foreground">Linked documents:</div>
                          {getRequirementLinks(req.id).map(link => {
                            const doc = entityDocuments.find(d => d.id === link.uploadedDocId)
                            if (!doc) return null

                            const FileIcon = getFileIcon(doc.fileType)
                            return (
                              <div key={link.uploadedDocId} className="flex items-center gap-2 p-2 bg-muted/50 rounded text-sm">
                                <FileIcon className="h-4 w-4" />
                                <span className="truncate">{doc.fileName}</span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 ml-auto"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleUnlinkDocument(link.uploadedDocId)
                                  }}
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Available Documents */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Available Documents
                </CardTitle>
                <CardDescription>
                  Entity-level uploaded documents available for linking
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {availableDocuments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No available documents</p>
                    <p className="text-sm">All documents have been linked or none uploaded</p>
                  </div>
                ) : (
                  availableDocuments.map(doc => {
                    const FileIcon = getFileIcon(doc.fileType)

                    return (
                      <div
                        key={doc.id}
                        className="p-4 border border-border rounded-lg hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <FileIcon className="h-8 w-8 text-muted-foreground mt-1" />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-foreground truncate">
                              {doc.metadata?.name || doc.fileName}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {formatFileSize(doc.fileSize)}
                            </p>
                            <Badge variant="secondary" className="mt-2">
                              Entity Upload
                            </Badge>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => previewDocument(doc)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {selectedRequirement && (
                              <Button
                                size="sm"
                                onClick={() => handleLinkDocument(doc.id, selectedRequirement.id)}
                              >
                                <Link className="h-4 w-4 mr-1" />
                                Link
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button onClick={saveLinks} className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                Save Links
              </Button>
              <Button variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
            </div>
          </div>
        </div>
      )}

      {!selectedCustomer && (user.role === "relationship_manager" || user.role === "analyst") && (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium text-foreground mb-2">Select a Customer</h3>
            <p className="text-muted-foreground">
              Choose a customer to view their uploaded documents and link them to requirements.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
