"use client"

import React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  MessageSquare,
  Search,
  Filter,
  Calendar,
  User,
  Building2,
  Send,
  Reply,
  ArrowUp,
  ArrowDown,
} from "lucide-react"
import {
  type UserRole,
  sampleCustomers,
  users,
  formatDateTime,
} from "@/lib/mock-data"
import { cn } from "@/lib/utils"

interface CurrentUser {
  email: string
  name: string
  role: UserRole
  company?: string
}

interface Message {
  id: string
  fromUserId: string
  toUserId: string
  subject: string
  content: string
  sentAt: string
  isRead: boolean
  relatedTo?: {
    type: "document" | "customer" | "general"
    id?: string
  }
}

interface MessageWithUsers extends Message {
  fromUser: {
    name: string
    role: UserRole
    company?: string
  }
  toUser: {
    name: string
    role: UserRole
    company?: string
  }
}

const sampleMessages: Message[] = [
  {
    id: "msg-1",
    fromUserId: "cust-1",
    toUserId: "rm-1",
    subject: "Document Upload Query",
    content: "Hi Sarah, I've uploaded the board resolution document but I'm not sure if it meets all the requirements. Could you please review and let me know if anything else is needed?",
    sentAt: "2026-01-15T14:30:00Z",
    isRead: true,
    relatedTo: { type: "document", id: "doc-3" },
  },
  {
    id: "msg-2",
    fromUserId: "rm-1",
    toUserId: "analyst-1",
    subject: "Urgent: ACME Ltd Onboarding Review",
    content: "Michael, could you please prioritize the ACME Ltd account opening documents? They're a high-value client and need to be processed quickly. Let me know if you need any additional information.",
    sentAt: "2026-01-15T16:45:00Z",
    isRead: true,
    relatedTo: { type: "customer", id: "cust-1" },
  },
  {
    id: "msg-3",
    fromUserId: "analyst-1",
    toUserId: "cust-1",
    subject: "Clarification Required: Director Passport",
    content: "Dear John, Thank you for submitting your director passport. However, we notice that some details are partially obscured. Please upload a clearer copy where all information is clearly visible. This will help us complete your verification process efficiently.",
    sentAt: "2026-01-12T09:00:00Z",
    isRead: true,
    relatedTo: { type: "document", id: "doc-4" },
  },
  {
    id: "msg-4",
    fromUserId: "cust-2",
    toUserId: "rm-1",
    subject: "Account Opening Timeline",
    content: "Hello Sarah, I wanted to check on the status of our account opening application. We submitted all documents last week - could you provide an update on when we can expect approval?",
    sentAt: "2026-01-16T11:20:00Z",
    isRead: false,
    relatedTo: { type: "customer", id: "cust-2" },
  },
  {
    id: "msg-5",
    fromUserId: "analyst-1",
    toUserId: "rm-1",
    subject: "Sterling Consultants Ltd - Review Complete",
    content: "Sarah, I've completed the review of Sterling Consultants Ltd documents. All requirements have been met and the account can proceed to final approval. Please let the client know they should receive confirmation within 24 hours.",
    sentAt: "2026-01-16T10:15:00Z",
    isRead: true,
    relatedTo: { type: "customer", id: "cust-2" },
  },
  {
    id: "msg-6",
    fromUserId: "rm-1",
    toUserId: "cust-3",
    subject: "Welcome to Meridian Bank - Next Steps",
    content: "Dear David, Welcome to Meridian Bank! Your account application has been received and is currently under review. We'll need you to submit the outstanding documents within the next 5 business days to avoid any delays. Please let me know if you have any questions.",
    sentAt: "2026-01-17T09:00:00Z",
    isRead: false,
    relatedTo: { type: "customer", id: "cust-3" },
  },
  {
    id: "msg-7",
    fromUserId: "cust-3",
    toUserId: "analyst-1",
    subject: "Document Submission Confirmation",
    content: "Hi Michael, I've just uploaded the requested documents for TechNova Solutions Ltd. Please let me know if you need any additional information or if everything looks good for approval.",
    sentAt: "2026-01-17T14:30:00Z",
    isRead: false,
    relatedTo: { type: "customer", id: "cust-3" },
  },
  {
    id: "msg-8",
    fromUserId: "admin-1",
    toUserId: "analyst-1",
    subject: "System Update: New Document Requirements",
    content: "Michael, we've updated the document requirements for corporate accounts. Please review the new AML compliance documents that are now required. This affects all pending applications.",
    sentAt: "2026-01-18T08:30:00Z",
    isRead: true,
    relatedTo: { type: "general" },
  },
]

const getRoleColor = (role: UserRole) => {
  switch (role) {
    case "customer":
      return "bg-blue-100 text-blue-800"
    case "relationship_manager":
      return "bg-green-100 text-green-800"
    case "analyst":
      return "bg-purple-100 text-purple-800"
    case "admin":
      return "bg-orange-100 text-orange-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

const getRoleLabel = (role: UserRole) => {
  switch (role) {
    case "customer":
      return "Customer"
    case "relationship_manager":
      return "RM"
    case "analyst":
      return "Analyst"
    case "admin":
      return "Admin"
    default:
      return role
  }
}

export default function MessagesPage() {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [messages, setMessages] = useState<MessageWithUsers[]>([])
  const [filteredMessages, setFilteredMessages] = useState<MessageWithUsers[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<string>("all")
  const [selectedSender, setSelectedSender] = useState<string>("all")
  const [sortBy, setSortBy] = useState<"date" | "sender">("date")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [selectedMessage, setSelectedMessage] = useState<MessageWithUsers | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  useEffect(() => {
    if (!user) return

    // Map user email to user ID
    const getUserIdFromEmail = (email: string) => {
      const userRecord = users.find(u => u.email === email) ||
                        sampleCustomers.find(c => c.contactEmail === email)
      if (userRecord) {
        return userRecord.id
      }
      // Fallback mapping for demo users
      if (email.includes("acmeltd")) return "cust-1"
      if (email.includes("sterlingconsultants")) return "cust-2"
      if (email.includes("technova")) return "cust-3"
      if (email.includes("meridianbank")) {
        if (email.includes("sarah")) return "rm-1"
        if (email.includes("michael")) return "analyst-1"
        if (email.includes("ramesh")) return "admin-1"
      }
      return ""
    }

    const currentUserId = getUserIdFromEmail(user.email)

    // Filter messages that involve the current user
    const userMessages = sampleMessages.filter(
      msg => msg.fromUserId === currentUserId || msg.toUserId === currentUserId
    )

    // Add user information to messages
    const messagesWithUsers: MessageWithUsers[] = userMessages.map(msg => {
      const fromUser = users.find(u => u.id === msg.fromUserId) ||
                      sampleCustomers.find(c => c.contactEmail.split("@")[0].replace(".", "-") === msg.fromUserId)
      const toUser = users.find(u => u.id === msg.toUserId) ||
                    sampleCustomers.find(c => c.contactEmail.split("@")[0].replace(".", "-") === msg.toUserId)

      return {
        ...msg,
        fromUser: fromUser ? {
          name: "name" in fromUser ? fromUser.name : fromUser.contactName,
          role: "role" in fromUser ? fromUser.role : "customer" as UserRole,
          company: "company" in fromUser ? fromUser.company : ("companyName" in fromUser ? fromUser.companyName : undefined),
        } : { name: "Unknown", role: "customer" as UserRole },
        toUser: toUser ? {
          name: "name" in toUser ? toUser.name : toUser.contactName,
          role: "role" in toUser ? toUser.role : "customer" as UserRole,
          company: "company" in toUser ? toUser.company : ("companyName" in toUser ? toUser.companyName : undefined),
        } : { name: "Unknown", role: "customer" as UserRole },
      }
    })

    setMessages(messagesWithUsers)
  }, [user])

  useEffect(() => {
    let filtered = [...messages]

    // Apply filters
    if (searchQuery) {
      filtered = filtered.filter(msg =>
        msg.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.fromUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.toUser.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (selectedCustomer !== "all") {
      filtered = filtered.filter(msg =>
        msg.fromUser.company === selectedCustomer ||
        msg.toUser.company === selectedCustomer ||
        msg.relatedTo?.id === selectedCustomer
      )
    }

    if (selectedSender !== "all") {
      filtered = filtered.filter(msg =>
        msg.fromUserId === selectedSender ||
        msg.toUserId === selectedSender
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0
      if (sortBy === "date") {
        comparison = new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime()
      } else {
        comparison = a.fromUser.name.localeCompare(b.fromUser.name)
      }
      return sortOrder === "asc" ? comparison : -comparison
    })

    setFilteredMessages(filtered)
  }, [messages, searchQuery, selectedCustomer, selectedSender, sortBy, sortOrder])

  const toggleSort = (field: "date" | "sender") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(field)
      setSortOrder("desc")
    }
  }

  const unreadCount = messages.filter(msg => !msg.isRead).length

  if (!user) return null

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold text-foreground">Messages</h1>
        <p className="text-muted-foreground">
          Communication history and notifications
          {unreadCount > 0 && (
            <Badge variant="secondary" className="ml-2 bg-red-100 text-red-800">
              {unreadCount} unread
            </Badge>
          )}
        </p>
      </div>

      {/* Filters (for RM and Analyst) */}
      {(user.role === "relationship_manager" || user.role === "analyst") && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search messages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger>
                  <SelectValue placeholder="All Customers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  {sampleCustomers.map(customer => (
                    <SelectItem key={customer.id} value={customer.companyName}>
                      {customer.companyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedSender} onValueChange={setSelectedSender}>
                <SelectTrigger>
                  <SelectValue placeholder="All Senders" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Senders</SelectItem>
                  {users.concat(
                    sampleCustomers.map(c => ({
                      id: c.contactEmail.split("@")[0].replace(".", "-"),
                      email: c.contactEmail,
                      name: c.contactName,
                      role: "customer" as UserRole,
                      company: c.companyName,
                    }))
                  ).map(person => (
                    <SelectItem key={person.id} value={person.id}>
                      {person.name} ({getRoleLabel(person.role)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => {
                const [field, order] = value.split("-")
                setSortBy(field as "date" | "sender")
                setSortOrder(order as "asc" | "desc")
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date-desc">Newest First</SelectItem>
                  <SelectItem value="date-asc">Oldest First</SelectItem>
                  <SelectItem value="sender-asc">Sender A-Z</SelectItem>
                  <SelectItem value="sender-desc">Sender Z-A</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Messages List */}
        <div className="lg:col-span-2 space-y-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Message History</CardTitle>
              <CardDescription>
                {filteredMessages.length} messages found
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {filteredMessages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No messages found</p>
                  <p className="text-sm">Try adjusting your filters</p>
                </div>
              ) : (
                filteredMessages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "p-4 border rounded-lg cursor-pointer transition-colors hover:bg-muted/50",
                      selectedMessage?.id === message.id && "border-primary bg-primary/5",
                      !message.isRead && "border-l-4 border-l-blue-500 bg-blue-50/30"
                    )}
                    onClick={() => setSelectedMessage(message)}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {message.fromUser.name.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-foreground truncate">
                            {message.fromUser.name}
                          </span>
                          <Badge
                            variant="secondary"
                            className={cn("text-xs", getRoleColor(message.fromUser.role))}
                          >
                            {getRoleLabel(message.fromUser.role)}
                          </Badge>
                          {!message.isRead && (
                            <div className="h-2 w-2 bg-blue-500 rounded-full" />
                          )}
                        </div>
                        <h4 className="font-medium text-sm text-foreground mb-1 truncate">
                          {message.subject}
                        </h4>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {message.content}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <span>{formatDateTime(message.sentAt)}</span>
                          {message.relatedTo && (
                            <>
                              <span>•</span>
                              <span className="capitalize">{message.relatedTo.type}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Message Detail */}
        <div className="space-y-3">
          {selectedMessage ? (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{selectedMessage.subject}</CardTitle>
                    <CardDescription className="mt-1">
                      From {selectedMessage.fromUser.name} to {selectedMessage.toUser.name}
                    </CardDescription>
                  </div>
                  <Badge
                    variant="secondary"
                    className={getRoleColor(selectedMessage.fromUser.role)}
                  >
                    {getRoleLabel(selectedMessage.fromUser.role)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {selectedMessage.content}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDateTime(selectedMessage.sentAt)}</span>
                  </div>
                  {selectedMessage.relatedTo && (
                    <div className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      <span className="capitalize">{selectedMessage.relatedTo.type}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Reply className="h-4 w-4 mr-2" />
                    Reply
                  </Button>
                  <Button variant="outline" size="sm">
                    <Send className="h-4 w-4 mr-2" />
                    Forward
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium text-foreground mb-2">Select a Message</h3>
                <p className="text-muted-foreground">
                  Choose a message from the list to view its details
                </p>
              </CardContent>
            </Card>
          )}

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Message Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Messages</span>
                <span className="font-medium">{messages.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Unread</span>
                <span className="font-medium text-blue-600">{unreadCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">This Week</span>
                <span className="font-medium">
                  {messages.filter(m => {
                    const messageDate = new Date(m.sentAt)
                    const weekAgo = new Date()
                    weekAgo.setDate(weekAgo.getDate() - 7)
                    return messageDate >= weekAgo
                  }).length}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
