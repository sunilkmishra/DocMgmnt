export type DocumentStatus = 
  | "not_started" 
  | "in_progress" 
  | "pending_approval" 
  | "approved" 
  | "rejected" 
  | "clarification_requested"
  | "deferred"
  | "waived"

export type UserRole = "customer" | "relationship_manager" | "analyst" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  company?: string
  avatar?: string
  password?: string
  startDate?: string
  endDate?: string
}

export interface DocumentRequirement {
  id: string
  name: string
  description: string
  category: string
  required: boolean
  acceptedFormats: string[]
  maxSizeMB: number
}

export interface DocumentMetadata {
  name: string
  documentType: string
  businessAccessLayer?: string
  geographicAccessLayer?: string
  expiryDate?: string
  comments?: string
}

export interface UploadedDocument {
  id: string
  requirementId: string
  fileName: string
  fileSize: number
  fileType: string
  uploadedAt: string
  uploadedBy: string
  status: DocumentStatus
  version: number
  comments: DocumentComment[]
  statusHistory: StatusChange[]
  metadata?: DocumentMetadata
  previewUrl?: string
}

// Document Type Options for metadata
export const documentTypeOptions = [
  "Business License",
  "Certificate of Incorporation",
  "Articles of Association",
  "Board Resolution",
  "Passport",
  "Driving License",
  "National ID Card",
  "Utility Bill",
  "Bank Statement",
  "Tax Certificate",
  "Financial Statement",
  "Annual Report",
  "VAT Certificate",
  "Trading License",
  "Regulatory Approval",
  "Source of Funds Letter",
  "Beneficial Owner Declaration",
  "Other",
]

// Business Related Access Layers
export const businessAccessLayers = [
  "Retail Banking",
  "Commercial Banking",
  "Corporate Banking",
  "Investment Banking",
  "Private Banking",
  "Trade Finance",
  "Treasury Operations",
  "Asset Management",
]

// Geographic Access Layers
export const geographicAccessLayers = [
  "United Kingdom",
  "European Union",
  "United States",
  "Asia Pacific",
  "Middle East",
  "Global",
  "Domestic Only",
]

// Customer Types for Business Banking
export const customerTypes = [
  "Sole Proprietor",
  "Business Banking",
  "Commercial Banking",
  "Corporate Banking",
  "Trust",
  "Partnership",
  "Limited Liability Partnership",
  "Charity",
  "Club/Association",
  "Public Sector",
]

export interface DocumentComment {
  id: string
  userId: string
  userName: string
  userRole: UserRole
  content: string
  createdAt: string
}

export interface StatusChange {
  status: DocumentStatus
  changedBy: string
  changedAt: string
  reason?: string
}

export interface Customer {
  id: string
  companyName: string
  companyNumber: string
  contactName: string
  contactEmail: string
  relationshipManagerId: string
  onboardingStartDate: string
  customerType: string
  documents: UploadedDocument[]
}

// UK Commercial Banking Document Requirements
export const documentRequirements: DocumentRequirement[] = [
  {
    id: "req-1",
    name: "Certificate of Incorporation",
    description: "Official certificate from Companies House confirming registration",
    category: "Company Registration",
    required: true,
    acceptedFormats: ["pdf", "jpg", "png"],
    maxSizeMB: 10,
  },
  {
    id: "req-2",
    name: "Memorandum & Articles of Association",
    description: "Constitutional documents outlining company rules and regulations",
    category: "Company Registration",
    required: true,
    acceptedFormats: ["pdf", "doc", "docx"],
    maxSizeMB: 25,
  },
  {
    id: "req-3",
    name: "Board Resolution",
    description: "Resolution authorising the opening of bank account and signatories",
    category: "Company Registration",
    required: true,
    acceptedFormats: ["pdf", "doc", "docx"],
    maxSizeMB: 10,
  },
  {
    id: "req-4",
    name: "Proof of Registered Address",
    description: "Utility bill or official document dated within last 3 months",
    category: "Address Verification",
    required: true,
    acceptedFormats: ["pdf", "jpg", "png"],
    maxSizeMB: 10,
  },
  {
    id: "req-5",
    name: "Director ID - Passport",
    description: "Valid passport for each director (certified copy)",
    category: "Director Identification",
    required: true,
    acceptedFormats: ["pdf", "jpg", "png"],
    maxSizeMB: 10,
  },
  {
    id: "req-6",
    name: "Director ID - Proof of Address",
    description: "Bank statement or utility bill for each director (within 3 months)",
    category: "Director Identification",
    required: true,
    acceptedFormats: ["pdf", "jpg", "png"],
    maxSizeMB: 10,
  },
  {
    id: "req-7",
    name: "Beneficial Owner Declaration",
    description: "Details of individuals owning 25% or more of the company",
    category: "Beneficial Ownership",
    required: true,
    acceptedFormats: ["pdf", "doc", "docx", "xlsx"],
    maxSizeMB: 10,
  },
  {
    id: "req-8",
    name: "Latest Annual Accounts",
    description: "Most recent filed accounts or management accounts if newly formed",
    category: "Financial Information",
    required: true,
    acceptedFormats: ["pdf", "xlsx", "xls"],
    maxSizeMB: 25,
  },
  {
    id: "req-9",
    name: "Business Plan",
    description: "Overview of business activities, projections, and banking requirements",
    category: "Financial Information",
    required: false,
    acceptedFormats: ["pdf", "doc", "docx", "ppt", "pptx"],
    maxSizeMB: 50,
  },
  {
    id: "req-10",
    name: "Source of Funds Declaration",
    description: "Documentation evidencing the legitimate source of business funds",
    category: "AML Compliance",
    required: true,
    acceptedFormats: ["pdf", "doc", "docx"],
    maxSizeMB: 10,
  },
  {
    id: "req-11",
    name: "Trading Licences/Permits",
    description: "Any relevant industry-specific licences or regulatory approvals",
    category: "Regulatory",
    required: false,
    acceptedFormats: ["pdf", "jpg", "png"],
    maxSizeMB: 10,
  },
  {
    id: "req-12",
    name: "VAT Registration Certificate",
    description: "HMRC VAT registration certificate if applicable",
    category: "Tax Documentation",
    required: false,
    acceptedFormats: ["pdf", "jpg", "png"],
    maxSizeMB: 10,
  },
]

// Sample customers with uploaded documents
export const sampleCustomers: Customer[] = [
  {
    id: "cust-1",
    companyName: "ACME Ltd",
    companyNumber: "12345678",
    contactName: "John Smith",
    contactEmail: "john.smith@acmeltd.co.uk",
    relationshipManagerId: "rm-1",
    onboardingStartDate: "2026-01-05",
    customerType: "Commercial Banking",
    documents: [
      {
        id: "doc-1",
        requirementId: "req-1",
        fileName: "certificate_of_incorporation.pdf",
        fileSize: 245000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-06T10:30:00Z",
        uploadedBy: "John Smith",
        status: "approved",
        version: 1,
        previewUrl: "/samples/certificate-of-incorporation.html",
        metadata: {
          name: "ACME Ltd Certificate of Incorporation",
          documentType: "Certificate of Incorporation",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Original certificate from Companies House dated 2019",
        },
        comments: [
          {
            id: "com-1",
            userId: "analyst-1",
            userName: "Michael Brown",
            userRole: "analyst",
            content: "Document verified against Companies House records. Approved.",
            createdAt: "2026-01-07T14:20:00Z",
          },
        ],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-06T10:30:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-06T10:31:00Z" },
          { status: "approved", changedBy: "Michael Brown", changedAt: "2026-01-07T14:20:00Z" },
        ],
      },
      {
        id: "doc-2",
        requirementId: "req-2",
        fileName: "articles_of_association_v2.pdf",
        fileSize: 1850000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-08T09:15:00Z",
        uploadedBy: "John Smith",
        status: "approved",
        version: 2,
        previewUrl: "/samples/articles-of-association.html",
        metadata: {
          name: "ACME Ltd Articles of Association",
          documentType: "Articles of Association",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Full document with amendments from 2023 AGM",
        },
        comments: [
          {
            id: "com-2",
            userId: "analyst-1",
            userName: "Michael Brown",
            userRole: "analyst",
            content: "Please upload the full document including any amendments.",
            createdAt: "2026-01-07T11:00:00Z",
          },
          {
            id: "com-3",
            userId: "cust-1",
            userName: "John Smith",
            userRole: "customer",
            content: "Uploaded the complete version with all amendments included.",
            createdAt: "2026-01-08T09:15:00Z",
          },
          {
            id: "com-4",
            userId: "analyst-1",
            userName: "Michael Brown",
            userRole: "analyst",
            content: "Thank you. Document now complete and approved.",
            createdAt: "2026-01-08T15:30:00Z",
          },
        ],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-06T11:00:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-06T11:01:00Z" },
          { status: "clarification_requested", changedBy: "Michael Brown", changedAt: "2026-01-07T11:00:00Z", reason: "Incomplete document" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-08T09:15:00Z" },
          { status: "approved", changedBy: "Michael Brown", changedAt: "2026-01-08T15:30:00Z" },
        ],
      },
      {
        id: "doc-3",
        requirementId: "req-3",
        fileName: "board_resolution_2026.pdf",
        fileSize: 125000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-10T16:45:00Z",
        uploadedBy: "John Smith",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/board-resolution.html",
        metadata: {
          name: "Board Resolution - Bank Account Opening",
          documentType: "Board Resolution",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: "2027-01-10",
          comments: "Resolution passed at board meeting on 8th January 2026",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-10T16:45:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-10T16:46:00Z" },
        ],
      },
      {
        id: "doc-4",
        requirementId: "req-5",
        fileName: "director_passport_john_smith.pdf",
        fileSize: 890000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-11T11:20:00Z",
        uploadedBy: "John Smith",
        status: "clarification_requested",
        version: 1,
        previewUrl: "/samples/passport-scan.html",
        metadata: {
          name: "John Smith - UK Passport",
          documentType: "Passport",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: "2032-05-15",
          comments: "Director identification document",
        },
        comments: [
          {
            id: "com-5",
            userId: "analyst-1",
            userName: "Michael Brown",
            userRole: "analyst",
            content: "The passport scan is partially obscured. Please upload a clearer copy where all details are visible.",
            createdAt: "2026-01-12T09:00:00Z",
          },
        ],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-11T11:20:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-11T11:21:00Z" },
          { status: "clarification_requested", changedBy: "Michael Brown", changedAt: "2026-01-12T09:00:00Z", reason: "Image quality issue" },
        ],
      },
      {
        id: "doc-5",
        requirementId: "req-8",
        fileName: "annual_accounts_2025.xlsx",
        fileSize: 2450000,
        fileType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        uploadedAt: "2026-01-13T14:00:00Z",
        uploadedBy: "Sarah Jones",
        status: "in_progress",
        version: 1,
        previewUrl: "/samples/annual-accounts.html",
        metadata: {
          name: "ACME Ltd Annual Accounts FY2025",
          documentType: "Financial Statement",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Audited financial statements for year ending December 2025",
        },
        comments: [
          {
            id: "com-6",
            userId: "rm-1",
            userName: "Sarah Jones",
            userRole: "relationship_manager",
            content: "Uploaded on behalf of client following phone consultation.",
            createdAt: "2026-01-13T14:00:00Z",
          },
        ],
        statusHistory: [
          { status: "in_progress", changedBy: "Sarah Jones", changedAt: "2026-01-13T14:00:00Z" },
        ],
      },
      {
        id: "doc-entity-1",
        requirementId: "entity-upload",
        fileName: "business_plan_presentation.pptx",
        fileSize: 5240000,
        fileType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        uploadedAt: "2026-01-14T10:30:00Z",
        uploadedBy: "John Smith",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/business-plan.html",
        metadata: {
          name: "ACME Ltd Business Plan 2026",
          documentType: "",
          businessAccessLayer: "",
          geographicAccessLayer: "",
          expiryDate: "",
          comments: "Entity level upload - metadata to be added later",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-14T10:30:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-14T10:31:00Z" },
        ],
      },
      {
        id: "doc-entity-2",
        requirementId: "entity-upload",
        fileName: "director_id_proof_bundle.pdf",
        fileSize: 3240000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-14T11:15:00Z",
        uploadedBy: "John Smith",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/passport-scan.html",
        metadata: {
          name: "Director Identification Documents",
          documentType: "",
          businessAccessLayer: "",
          geographicAccessLayer: "",
          expiryDate: "",
          comments: "Entity level upload - metadata to be added later",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-14T11:15:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-14T11:16:00Z" },
        ],
      },
      {
        id: "doc-entity-3",
        requirementId: "entity-upload",
        fileName: "financial_projections_2026.xlsx",
        fileSize: 1870000,
        fileType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        uploadedAt: "2026-01-14T12:00:00Z",
        uploadedBy: "John Smith",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/annual-accounts.html",
        metadata: {
          name: "Financial Projections 2026",
          documentType: "",
          businessAccessLayer: "",
          geographicAccessLayer: "",
          expiryDate: "",
          comments: "Entity level upload - metadata to be added later",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-14T12:00:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-14T12:01:00Z" },
        ],
      },
      {
        id: "doc-entity-4",
        requirementId: "entity-upload",
        fileName: "regulatory_approvals_collection.pdf",
        fileSize: 2890000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-14T13:30:00Z",
        uploadedBy: "John Smith",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/utility-bill.html",
        metadata: {
          name: "Regulatory Approvals Collection",
          documentType: "",
          businessAccessLayer: "",
          geographicAccessLayer: "",
          expiryDate: "",
          comments: "Entity level upload - metadata to be added later",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "John Smith", changedAt: "2026-01-14T13:30:00Z" },
          { status: "pending_approval", changedBy: "John Smith", changedAt: "2026-01-14T13:31:00Z" },
        ],
      },
    ],
  },
  {
    id: "cust-2",
    companyName: "Sterling Consultants Ltd",
    companyNumber: "87654321",
    contactName: "Emma Wilson",
    contactEmail: "emma@sterlingconsultants.co.uk",
    relationshipManagerId: "rm-1",
    onboardingStartDate: "2026-01-10",
    customerType: "Corporate Banking",
    documents: [
      {
        id: "doc-6",
        requirementId: "req-1",
        fileName: "sterling_incorporation_cert.pdf",
        fileSize: 198000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-10T15:00:00Z",
        uploadedBy: "Emma Wilson",
        status: "approved",
        version: 1,
        previewUrl: "/samples/certificate-of-incorporation-sterling.html",
        metadata: {
          name: "Sterling Consultants Ltd Certificate",
          documentType: "Certificate of Incorporation",
          businessAccessLayer: "Corporate Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Original certificate from Companies House",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "Emma Wilson", changedAt: "2026-01-10T15:00:00Z" },
          { status: "pending_approval", changedBy: "Emma Wilson", changedAt: "2026-01-10T15:01:00Z" },
          { status: "approved", changedBy: "Michael Brown", changedAt: "2026-01-11T10:00:00Z" },
        ],
      },
      {
        id: "doc-7",
        requirementId: "req-4",
        fileName: "utility_bill_dec_2025.pdf",
        fileSize: 456000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-12T09:30:00Z",
        uploadedBy: "Emma Wilson",
        status: "rejected",
        version: 1,
        previewUrl: "/samples/utility-bill.html",
        metadata: {
          name: "British Gas Electricity Bill",
          documentType: "Utility Bill",
          businessAccessLayer: "Corporate Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: "2026-01-31",
          comments: "Proof of registered address - needs more recent bill",
        },
        comments: [
          {
            id: "com-7",
            userId: "analyst-1",
            userName: "Michael Brown",
            userRole: "analyst",
            content: "This utility bill is dated October 2025, which is more than 3 months old. Please provide a more recent document.",
            createdAt: "2026-01-12T16:00:00Z",
          },
        ],
        statusHistory: [
          { status: "in_progress", changedBy: "Emma Wilson", changedAt: "2026-01-12T09:30:00Z" },
          { status: "pending_approval", changedBy: "Emma Wilson", changedAt: "2026-01-12T09:31:00Z" },
          { status: "rejected", changedBy: "Michael Brown", changedAt: "2026-01-12T16:00:00Z", reason: "Document too old" },
        ],
      },
      {
        id: "doc-8",
        requirementId: "req-5",
        fileName: "director_passport_emma_wilson.pdf",
        fileSize: 875000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-13T14:20:00Z",
        uploadedBy: "Emma Wilson",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/passport-scan.html",
        metadata: {
          name: "Emma Wilson - UK Passport",
          documentType: "Passport",
          businessAccessLayer: "Corporate Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: "2030-08-15",
          comments: "Director identification document",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "Emma Wilson", changedAt: "2026-01-13T14:20:00Z" },
          { status: "pending_approval", changedBy: "Emma Wilson", changedAt: "2026-01-13T14:21:00Z" },
        ],
      },
      {
        id: "doc-9",
        requirementId: "req-8",
        fileName: "sterling_accounts_2024.xlsx",
        fileSize: 2100000,
        fileType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        uploadedAt: "2026-01-14T10:45:00Z",
        uploadedBy: "Emma Wilson",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/annual-accounts.html",
        metadata: {
          name: "Sterling Consultants Ltd Annual Accounts 2024",
          documentType: "Financial Statement",
          businessAccessLayer: "Corporate Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Audited financial statements for year ending December 2024",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "Emma Wilson", changedAt: "2026-01-14T10:45:00Z" },
          { status: "pending_approval", changedBy: "Emma Wilson", changedAt: "2026-01-14T10:46:00Z" },
        ],
      },
      {
        id: "doc-10",
        requirementId: "req-10",
        fileName: "source_of_funds_declaration.pdf",
        fileSize: 320000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-15T09:30:00Z",
        uploadedBy: "Emma Wilson",
        status: "pending_approval",
        version: 1,
        metadata: {
          name: "Source of Funds Declaration",
          documentType: "Source of Funds Letter",
          businessAccessLayer: "Corporate Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Declaration of legitimate business funding sources",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "Emma Wilson", changedAt: "2026-01-15T09:30:00Z" },
          { status: "pending_approval", changedBy: "Emma Wilson", changedAt: "2026-01-15T09:31:00Z" },
        ],
      },
    ],
  },
  {
    id: "cust-3",
    companyName: "TechNova Solutions Ltd",
    companyNumber: "11223344",
    contactName: "David Chen",
    contactEmail: "david.chen@technova.co.uk",
    relationshipManagerId: "rm-1",
    onboardingStartDate: "2026-01-12",
    customerType: "Commercial Banking",
    documents: [
      {
        id: "doc-11",
        requirementId: "req-1",
        fileName: "technova_incorporation_cert.pdf",
        fileSize: 223000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-12T13:20:00Z",
        uploadedBy: "David Chen",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/certificate-of-incorporation.html",
        metadata: {
          name: "TechNova Solutions Ltd Certificate",
          documentType: "Certificate of Incorporation",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Certificate issued in 2023",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "David Chen", changedAt: "2026-01-12T13:20:00Z" },
          { status: "pending_approval", changedBy: "David Chen", changedAt: "2026-01-12T13:21:00Z" },
        ],
      },
      {
        id: "doc-12",
        requirementId: "req-3",
        fileName: "board_resolution_technova.pdf",
        fileSize: 145000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-13T11:45:00Z",
        uploadedBy: "David Chen",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/board-resolution.html",
        metadata: {
          name: "Board Resolution - Account Opening",
          documentType: "Board Resolution",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: "2027-01-13",
          comments: "Board meeting held on 10th January 2026",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "David Chen", changedAt: "2026-01-13T11:45:00Z" },
          { status: "pending_approval", changedBy: "David Chen", changedAt: "2026-01-13T11:46:00Z" },
        ],
      },
      {
        id: "doc-13",
        requirementId: "req-5",
        fileName: "director_passport_david_chen.pdf",
        fileSize: 912000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-14T14:30:00Z",
        uploadedBy: "David Chen",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/passport-scan.html",
        metadata: {
          name: "David Chen - UK Passport",
          documentType: "Passport",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: "2031-03-22",
          comments: "Director and majority shareholder",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "David Chen", changedAt: "2026-01-14T14:30:00Z" },
          { status: "pending_approval", changedBy: "David Chen", changedAt: "2026-01-14T14:31:00Z" },
        ],
      },
      {
        id: "doc-14",
        requirementId: "req-8",
        fileName: "technova_accounts_2024.pdf",
        fileSize: 1850000,
        fileType: "application/pdf",
        uploadedAt: "2026-01-15T10:15:00Z",
        uploadedBy: "David Chen",
        status: "pending_approval",
        version: 1,
        previewUrl: "/samples/annual-accounts.html",
        metadata: {
          name: "TechNova Solutions Ltd Accounts 2024",
          documentType: "Financial Statement",
          businessAccessLayer: "Commercial Banking",
          geographicAccessLayer: "United Kingdom",
          expiryDate: undefined,
          comments: "Management accounts for newly formed company",
        },
        comments: [],
        statusHistory: [
          { status: "in_progress", changedBy: "David Chen", changedAt: "2026-01-15T10:15:00Z" },
          { status: "pending_approval", changedBy: "David Chen", changedAt: "2026-01-15T10:16:00Z" },
        ],
      },
    ],
  },
]

export const users: User[] = [
  {
    id: "cust-1",
    email: "john.smith@acmeltd.co.uk",
    name: "John Smith",
    role: "customer",
    company: "ACME Ltd",
  },
  {
    id: "cust-2",
    email: "emma@sterlingconsultants.co.uk",
    name: "Emma Wilson",
    role: "customer",
    company: "Sterling Consultants Ltd",
  },
  {
    id: "rm-1",
    email: "sarah.jones@meridianbank.co.uk",
    name: "Sarah Jones",
    role: "relationship_manager",
  },
  {
    id: "analyst-1",
    email: "michael.brown@meridianbank.co.uk",
    name: "Michael Brown",
    role: "analyst",
  },
  {
    id: "admin-1",
    email: "ramesh.kumar@meridianbank.co.uk",
    name: "Ramesh Kumar",
    role: "admin",
  },
]

export function getStatusColor(status: DocumentStatus): string {
  switch (status) {
    case "not_started":
      return "bg-muted text-muted-foreground"
    case "in_progress":
      return "bg-blue-100 text-blue-800"
    case "pending_approval":
      return "bg-amber-100 text-amber-800"
    case "approved":
      return "bg-emerald-100 text-emerald-800"
    case "rejected":
      return "bg-red-100 text-red-800"
    case "clarification_requested":
      return "bg-orange-100 text-orange-800"
    case "deferred":
      return "bg-purple-100 text-purple-800"
    case "waived":
      return "bg-slate-100 text-slate-800"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export function getStatusLabel(status: DocumentStatus): string {
  switch (status) {
    case "not_started":
      return "Not Started"
    case "in_progress":
      return "In Progress"
    case "pending_approval":
      return "Pending Approval"
    case "approved":
      return "Approved"
    case "rejected":
      return "Rejected"
    case "clarification_requested":
      return "Clarification Requested"
    case "deferred":
      return "Deferred"
    case "waived":
      return "Waived"
    default:
      return status
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function downloadDocument(url: string, fileName: string): void {
  // Create a link element and trigger download
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.target = "_blank"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function getClarificationComment(doc: UploadedDocument): string | null {
  if (doc.status !== "clarification_requested") return null
  
  // First check for the most recent clarification comment from an analyst
  const clarificationComment = doc.comments
    .filter(c => c.userRole === "analyst" || c.userRole === "relationship_manager")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
  
  if (clarificationComment) {
    return clarificationComment.content
  }
  
  // Fallback to the reason in status history
  const clarificationStatus = doc.statusHistory
    .filter(s => s.status === "clarification_requested")
    .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime())[0]
  
  return clarificationStatus?.reason || "Clarification has been requested for this document."
}
