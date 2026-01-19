"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"

import { Plus, Edit, Trash2, FileType, Settings } from "lucide-react"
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

interface DocumentTypeForm {
  name: string
  description: string
  category: string
  required: boolean
  acceptedFormats: string[]
  maxSizeMB: number
  customerTypes: string[]
}

export default function DocumentTypesPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [allDocumentTypes, setAllDocumentTypes] = useState<DocumentRequirement[]>(documentRequirements)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingDocType, setEditingDocType] = useState<DocumentRequirement | null>(null)
  const [formData, setFormData] = useState<DocumentTypeForm>({
    name: "",
    description: "",
    category: "",
    required: true,
    acceptedFormats: ["pdf"],
    maxSizeMB: 10,
    customerTypes: [],
  })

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

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      required: true,
      acceptedFormats: ["pdf"],
      maxSizeMB: 10,
      customerTypes: [],
    })
  }

  const handleCreate = () => {
    if (!formData.name || !formData.description || !formData.category) return

    const newDocType: DocumentRequirement = {
      id: `req-${Date.now()}`,
      name: formData.name,
      description: formData.description,
      category: formData.category,
      required: formData.required,
      acceptedFormats: formData.acceptedFormats,
      maxSizeMB: formData.maxSizeMB,
    }

    setAllDocumentTypes([...allDocumentTypes, newDocType])
    setIsCreateDialogOpen(false)
    resetForm()
  }

  const handleEdit = (docType: DocumentRequirement) => {
    setEditingDocType(docType)
    setFormData({
      name: docType.name,
      description: docType.description,
      category: docType.category,
      required: docType.required,
      acceptedFormats: docType.acceptedFormats,
      maxSizeMB: docType.maxSizeMB,
      customerTypes: [], // For now, we'll manage this separately
    })
  }

  const handleUpdate = () => {
    if (!editingDocType || !formData.name || !formData.description || !formData.category) return

    const updatedDocType: DocumentRequirement = {
      ...editingDocType,
      name: formData.name,
      description: formData.description,
      category: formData.category,
      required: formData.required,
      acceptedFormats: formData.acceptedFormats,
      maxSizeMB: formData.maxSizeMB,
    }

    setAllDocumentTypes(allDocumentTypes.map(d => d.id === editingDocType.id ? updatedDocType : d))
    setEditingDocType(null)
    resetForm()
  }

  const handleDelete = (docTypeId: string) => {
    setAllDocumentTypes(allDocumentTypes.filter(d => d.id !== docTypeId))
  }

  const toggleFormat = (format: string) => {
    setFormData(prev => ({
      ...prev,
      acceptedFormats: prev.acceptedFormats.includes(format)
        ? prev.acceptedFormats.filter(f => f !== format)
        : [...prev.acceptedFormats, format]
    }))
  }

  const availableFormats = ["pdf", "jpg", "png", "doc", "docx", "xlsx", "xls"]

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Document Types Management</h1>
          <p className="text-muted-foreground mt-2">Define document requirements and associate them with customer types</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Document Type
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Document Type</DialogTitle>
              <DialogDescription>
                Define a new document requirement with details and specifications.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="col-span-3"
                  placeholder="Certificate of Incorporation"
                />
              </div>
              <div className="grid grid-cols-4 items-start gap-4">
                <Label htmlFor="description" className="text-right pt-2">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="col-span-3"
                  placeholder="Detailed description of the document requirement"
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right">
                  Category
                </Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="col-span-3"
                  placeholder="Company Registration"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="required" className="text-right">
                  Required
                </Label>
                <Select value={formData.required ? "true" : "false"} onValueChange={(value) => setFormData({...formData, required: value === "true"})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Yes (Required)</SelectItem>
                    <SelectItem value="false">No (Optional)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="formats" className="text-right">
                  Accepted Formats
                </Label>
                <Input
                  id="formats"
                  value={formData.acceptedFormats.join(", ")}
                  onChange={(e) => setFormData({...formData, acceptedFormats: e.target.value.split(", ").filter(f => f.trim())})}
                  className="col-span-3"
                  placeholder="pdf, jpg, png"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="maxSize" className="text-right">
                  Max Size (MB)
                </Label>
                <Input
                  id="maxSize"
                  type="number"
                  value={formData.maxSizeMB}
                  onChange={(e) => setFormData({...formData, maxSizeMB: parseInt(e.target.value) || 10})}
                  className="col-span-3"
                  min="1"
                  max="100"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate}>Create Document Type</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Document Types</CardTitle>
          <CardDescription>
            {allDocumentTypes.length} document requirements • {allDocumentTypes.filter(d => d.required).length} required • {allDocumentTypes.filter(d => !d.required).length} optional
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {allDocumentTypes.map((docType) => (
              <Card key={docType.id} className="relative">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{docType.name}</CardTitle>
                      <CardDescription className="text-sm">{docType.category}</CardDescription>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(docType)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(docType.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {docType.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Required:</span>
                      <Badge variant={docType.required ? "default" : "secondary"}>
                        {docType.required ? "Yes" : "No"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Formats:</span>
                      <div className="flex gap-1">
                        {docType.acceptedFormats.slice(0, 3).map((format) => (
                          <Badge key={format} variant="outline" className="text-xs">
                            {format.toUpperCase()}
                          </Badge>
                        ))}
                        {docType.acceptedFormats.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{docType.acceptedFormats.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Max Size:</span>
                      <span className="text-sm font-medium">{docType.maxSizeMB}MB</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>



      {/* Edit Document Type Dialog */}
      <Dialog open={!!editingDocType} onOpenChange={(open) => !open && setEditingDocType(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Document Type</DialogTitle>
            <DialogDescription>
              Update document type information and specifications.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-name" className="text-right">
                Name
              </Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="edit-description" className="text-right pt-2">
                Description
              </Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="col-span-3"
                rows={3}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-category" className="text-right">
                Category
              </Label>
              <Input
                id="edit-category"
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-required" className="text-right">
                Required
              </Label>
              <Select value={formData.required ? "true" : "false"} onValueChange={(value) => setFormData({...formData, required: value === "true"})}>
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Yes (Required)</SelectItem>
                  <SelectItem value="false">No (Optional)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-formats" className="text-right">
                Accepted Formats
              </Label>
              <Input
                id="edit-formats"
                value={formData.acceptedFormats.join(", ")}
                onChange={(e) => setFormData({...formData, acceptedFormats: e.target.value.split(", ").filter(f => f.trim())})}
                className="col-span-3"
                placeholder="pdf, jpg, png"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-maxSize" className="text-right">
                Max Size (MB)
              </Label>
              <Input
                id="edit-maxSize"
                type="number"
                value={formData.maxSizeMB}
                onChange={(e) => setFormData({...formData, maxSizeMB: parseInt(e.target.value) || 10})}
                className="col-span-3"
                min="1"
                max="100"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleUpdate}>Update Document Type</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
