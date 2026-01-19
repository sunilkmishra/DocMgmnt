"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Building, Users } from "lucide-react"
import { sampleCustomers, customerTypes, users, type Customer, type UserRole } from "@/lib/mock-data"
import { formatDate } from "@/lib/mock-data"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
  password?: string
  startDate?: string
  endDate?: string
}

export default function AdminCustomersPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [allCustomers, setAllCustomers] = useState<Customer[]>(sampleCustomers)
  const [allUsers, setAllUsers] = useState(users)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState({
    companyName: "",
    companyNumber: "",
    contactName: "",
    contactEmail: "",
    relationshipManagerId: "",
    customerType: "",
    onboardingStartDate: "",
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
      companyName: "",
      companyNumber: "",
      contactName: "",
      contactEmail: "",
      relationshipManagerId: "",
      customerType: "",
      onboardingStartDate: "",
    })
  }

  const handleCreate = () => {
    if (!formData.companyName || !formData.contactName || !formData.contactEmail) return

    const newCustomer: Customer = {
      id: `cust-${Date.now()}`,
      companyName: formData.companyName,
      companyNumber: formData.companyNumber,
      contactName: formData.contactName,
      contactEmail: formData.contactEmail,
      relationshipManagerId: formData.relationshipManagerId || allUsers.find(u => u.role === "relationship_manager")?.id || "",
      customerType: formData.customerType,
      onboardingStartDate: formData.onboardingStartDate,
      documents: [],
    }

    setAllCustomers([...allCustomers, newCustomer])
    setIsCreateDialogOpen(false)
    resetForm()
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      companyName: customer.companyName,
      companyNumber: customer.companyNumber,
      contactName: customer.contactName,
      contactEmail: customer.contactEmail,
      relationshipManagerId: customer.relationshipManagerId,
      customerType: customer.customerType,
      onboardingStartDate: customer.onboardingStartDate,
    })
  }

  const handleUpdate = () => {
    if (!editingCustomer || !formData.companyName || !formData.contactName || !formData.contactEmail) return

    const updatedCustomer: Customer = {
      ...editingCustomer,
      companyName: formData.companyName,
      companyNumber: formData.companyNumber,
      contactName: formData.contactName,
      contactEmail: formData.contactEmail,
      relationshipManagerId: formData.relationshipManagerId,
      customerType: formData.customerType,
      onboardingStartDate: formData.onboardingStartDate,
    }

    setAllCustomers(allCustomers.map(c => c.id === editingCustomer.id ? updatedCustomer : c))
    setEditingCustomer(null)
    resetForm()
  }

  const handleDelete = (customerId: string) => {
    setAllCustomers(allCustomers.filter(c => c.id !== customerId))
  }

  const getRelationshipManagerName = (rmId: string) => {
    const rm = allUsers.find(u => u.id === rmId)
    return rm ? rm.name : "Unassigned"
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Customer Management</h1>
          <p className="text-muted-foreground mt-2">Create and manage customer profiles with different business types</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Customer</DialogTitle>
              <DialogDescription>
                Add a new customer profile with contact details and business type.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="companyName" className="text-right">
                  Company Name
                </Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  className="col-span-3"
                  placeholder="Company Ltd"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="companyNumber" className="text-right">
                  Company Number
                </Label>
                <Input
                  id="companyNumber"
                  value={formData.companyNumber}
                  onChange={(e) => setFormData({...formData, companyNumber: e.target.value})}
                  className="col-span-3"
                  placeholder="12345678"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contactName" className="text-right">
                  Contact Name
                </Label>
                <Input
                  id="contactName"
                  value={formData.contactName}
                  onChange={(e) => setFormData({...formData, contactName: e.target.value})}
                  className="col-span-3"
                  placeholder="John Smith"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contactEmail" className="text-right">
                  Contact Email
                </Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({...formData, contactEmail: e.target.value})}
                  className="col-span-3"
                  placeholder="contact@company.com"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customerType" className="text-right">
                  Business Type
                </Label>
                <Select value={formData.customerType} onValueChange={(value) => setFormData({...formData, customerType: value})}>
                  <SelectTrigger className="col-span-3">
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
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="relationshipManager" className="text-right">
                  Relationship Manager
                </Label>
                <Select value={formData.relationshipManagerId} onValueChange={(value) => setFormData({...formData, relationshipManagerId: value})}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select relationship manager" />
                  </SelectTrigger>
                  <SelectContent>
                    {allUsers.filter(u => u.role === "relationship_manager").map((rm) => (
                      <SelectItem key={rm.id} value={rm.id}>
                        {rm.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="onboardingStartDate" className="text-right">
                  Onboarding Start
                </Label>
                <Input
                  id="onboardingStartDate"
                  type="date"
                  value={formData.onboardingStartDate}
                  onChange={(e) => setFormData({...formData, onboardingStartDate: e.target.value})}
                  className="col-span-3"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate}>Create Customer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Customers</CardTitle>
          <CardDescription>
            {allCustomers.length} total customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {allCustomers.map((customer) => (
              <Card key={customer.id} className="relative">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{customer.companyName}</CardTitle>
                      <CardDescription className="text-sm">{customer.companyNumber}</CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(customer)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(customer.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Contact:</span>
                      <span className="text-sm font-medium">{customer.contactName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Email:</span>
                      <span className="text-sm">{customer.contactEmail}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Type:</span>
                      <Badge variant="secondary">{customer.customerType}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">RM:</span>
                      <span className="text-sm">{getRelationshipManagerName(customer.relationshipManagerId)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Started:</span>
                      <span className="text-sm">{formatDate(customer.onboardingStartDate)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Documents:</span>
                      <Badge variant="outline">{customer.documents.length}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Customer Dialog */}
      <Dialog open={!!editingCustomer} onOpenChange={(open) => !open && setEditingCustomer(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Customer</DialogTitle>
            <DialogDescription>
              Update customer information and details.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-companyName" className="text-right">
                Company Name
              </Label>
              <Input
                id="edit-companyName"
                value={formData.companyName}
                onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-companyNumber" className="text-right">
                Company Number
              </Label>
              <Input
                id="edit-companyNumber"
                value={formData.companyNumber}
                onChange={(e) => setFormData({...formData, companyNumber: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-contactName" className="text-right">
                Contact Name
              </Label>
              <Input
                id="edit-contactName"
                value={formData.contactName}
                onChange={(e) => setFormData({...formData, contactName: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-contactEmail" className="text-right">
                Contact Email
              </Label>
              <Input
                id="edit-contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData({...formData, contactEmail: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-customerType" className="text-right">
                Business Type
              </Label>
              <Select value={formData.customerType} onValueChange={(value) => setFormData({...formData, customerType: value})}>
                <SelectTrigger className="col-span-3">
                  <SelectValue />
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
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-relationshipManager" className="text-right">
                Relationship Manager
              </Label>
              <Select value={formData.relationshipManagerId} onValueChange={(value) => setFormData({...formData, relationshipManagerId: value})}>
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {allUsers.filter(u => u.role === "relationship_manager").map((rm) => (
                    <SelectItem key={rm.id} value={rm.id}>
                      {rm.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-onboardingStartDate" className="text-right">
                Onboarding Start
              </Label>
              <Input
                id="edit-onboardingStartDate"
                type="date"
                value={formData.onboardingStartDate}
                onChange={(e) => setFormData({...formData, onboardingStartDate: e.target.value})}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleUpdate}>Update Customer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
