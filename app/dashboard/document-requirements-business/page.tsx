"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Save, CheckCircle2, AlertCircle } from "lucide-react"
import { documentRequirements, customerTypes, type DocumentRequirement, type UserRole } from "@/lib/mock-data"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
  password?: string
  startDate?: string
  endDate?: string
}

interface DocumentRequirementMapping {
  customerType: string
  documentId: string
  required: boolean
  enabled: boolean
}

// Mock data for document requirements per customer type
// In a real app, this would be stored in a database
const mockDocumentMappings: DocumentRequirementMapping[] = [
  // Commercial Banking
  { customerType: "Commercial Banking", documentId: "req-1", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-2", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-3", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-4", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-5", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-6", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-7", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-8", required: true, enabled: true },
  { customerType: "Commercial Banking", documentId: "req-10", required: true, enabled: true },

  // Corporate Banking
  { customerType: "Corporate Banking", documentId: "req-1", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-2", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-3", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-4", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-5", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-6", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-7", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-8", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-9", required: false, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-10", required: true, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-11", required: false, enabled: true },
  { customerType: "Corporate Banking", documentId: "req-12", required: false, enabled: true },

  // Sole Proprietor
  { customerType: "Sole Proprietor", documentId: "req-1", required: true, enabled: true },
  { customerType: "Sole Proprietor", documentId: "req-4", required: true, enabled: true },
  { customerType: "Sole Proprietor", documentId: "req-5", required: true, enabled: true },
  { customerType: "Sole Proprietor", documentId: "req-6", required: true, enabled: true },
  { customerType: "Sole Proprietor", documentId: "req-10", required: true, enabled: true },
]

export default function DocumentRequirementsBusinessPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [selectedCustomerType, setSelectedCustomerType] = useState<string>("Commercial Banking")
  const [documentMappings, setDocumentMappings] = useState<DocumentRequirementMapping[]>(mockDocumentMappings)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser))
    }
  }, [])

  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-destructive">Access Denied</h1>
          <p className="text-muted-foreground mt-2">You need administrator privileges to access this page.</p>
        </div>
      </div>
    )
  }

  const getMappingForDocument = (documentId: string): DocumentRequirementMapping | undefined => {
    return documentMappings.find(
      m => m.customerType === selectedCustomerType && m.documentId === documentId
    )
  }

  const updateMapping = (documentId: string, updates: Partial<DocumentRequirementMapping>) => {
    setDocumentMappings(prev => {
      const existing = prev.find(
        m => m.customerType === selectedCustomerType && m.documentId === documentId
      )

      if (existing) {
        return prev.map(m =>
          m.customerType === selectedCustomerType && m.documentId === documentId
            ? { ...m, ...updates }
            : m
        )
      } else {
        return [...prev, {
          customerType: selectedCustomerType,
          documentId,
          required: false,
          enabled: false,
          ...updates
        }]
      }
    })
    setHasChanges(true)
  }

  const handleSave = () => {
    // In a real app, this would save to the backend
    console.log("Saving document requirements for", selectedCustomerType, documentMappings.filter(m => m.customerType === selectedCustomerType))
    setHasChanges(false)
    // You could show a success toast here
  }

  const getEnabledDocumentsCount = () => {
    return documentMappings.filter(m => m.customerType === selectedCustomerType && m.enabled).length
  }

  const getRequiredDocumentsCount = () => {
    return documentMappings.filter(m => m.customerType === selectedCustomerType && m.enabled && m.required).length
  }

  const getOptionalDocumentsCount = () => {
    return documentMappings.filter(m => m.customerType === selectedCustomerType && m.enabled && !m.required).length
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Document Requirements by Business Type</h1>
          <p className="text-muted-foreground mt-2">Configure document requirements for each customer business type</p>
        </div>
        {hasChanges && (
          <Button onClick={handleSave} className="flex items-center gap-2">
            <Save className="h-4 w-4" />
            Save Changes
          </Button>
        )}
      </div>

      {/* Customer Type Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select Business Type</CardTitle>
          <CardDescription>
            Choose a customer business type to configure document requirements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="w-64">
              <Select value={selectedCustomerType} onValueChange={setSelectedCustomerType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select business type" />
                </SelectTrigger>
                <SelectContent>
                  {customerTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>{getEnabledDocumentsCount()} enabled</span>
              </div>
              <div className="flex items-center gap-1">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span>{getRequiredDocumentsCount()} required</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="h-4 w-4 rounded-full bg-blue-600" />
                <span>{getOptionalDocumentsCount()} optional</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Document Requirements Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Document Requirements for {selectedCustomerType}</CardTitle>
          <CardDescription>
            Configure which documents are required for this business type and whether they are mandatory or optional
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {documentRequirements.map((docType) => {
              const mapping = getMappingForDocument(docType.id)
              const isEnabled = mapping?.enabled || false
              const isRequired = mapping?.required || false

              return (
                <div key={docType.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-start gap-3">
                      <div className="pt-1">
                        <Button
                          variant={isEnabled ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateMapping(docType.id, { enabled: !isEnabled })}
                        >
                          {isEnabled ? "Enabled" : "Disabled"}
                        </Button>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">
                          {docType.name}
                        </Label>
                        <p className="text-xs text-muted-foreground">{docType.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {docType.category}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            Max: {docType.maxSizeMB}MB
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isEnabled && (
                    <div className="flex items-center gap-4 ml-4">
                      <Select
                        value={isRequired ? "required" : "optional"}
                        onValueChange={(value) =>
                          updateMapping(docType.id, { required: value === "required" })
                        }
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="required">Mandatory</SelectItem>
                          <SelectItem value="optional">Optional</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {hasChanges && (
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center gap-2 text-amber-800">
                <AlertCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Unsaved Changes</span>
              </div>
              <p className="text-sm text-amber-700 mt-1">
                You have unsaved changes for {selectedCustomerType}. Click "Save Changes" to apply them.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{documentRequirements.length}</div>
              <div className="text-sm text-muted-foreground">Total Documents</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{getEnabledDocumentsCount()}</div>
              <div className="text-sm text-muted-foreground">Enabled for {selectedCustomerType}</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{getRequiredDocumentsCount()}</div>
              <div className="text-sm text-muted-foreground">Mandatory</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{getOptionalDocumentsCount()}</div>
              <div className="text-sm text-muted-foreground">Optional</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
