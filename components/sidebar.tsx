"use client"

import React from "react"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Upload,
  FileText,
  Users,
  CheckSquare,
  Building2,
  LogOut,
  Settings,
  ChevronLeft,
  ChevronRight,
  UserCog,
  FileType,
  Building,
  FileWarning,
  Link as LinkIcon,
  MessageSquare
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import type { UserRole } from "@/lib/mock-data"

interface SidebarProps {
  userRole: UserRole
  userName: string
  userCompany?: string
}

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
  roles: UserRole[]
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["customer", "relationship_manager", "analyst", "admin"],
  },
  {
    href: "/dashboard/upload",
    label: "Upload Documents",
    icon: Upload,
    roles: ["customer", "relationship_manager"],
  },
  {
    href: "/dashboard/link-documents",
    label: "Link Documents",
    icon: LinkIcon,
    roles: ["customer", "relationship_manager"],
  },
  {
    href: "/dashboard/documents",
    label: "My Documents",
    icon: FileText,
    roles: ["customer"],
  },
  {
    href: "/dashboard/customers",
    label: "Customer Documents",
    icon: Users,
    roles: ["relationship_manager", "analyst"],
  },
  {
    href: "/dashboard/review",
    label: "Review Queue",
    icon: CheckSquare,
    roles: ["analyst"],
  },
  {
    href: "/dashboard/users",
    label: "User Management",
    icon: UserCog,
    roles: ["admin"],
  },
  {
    href: "/dashboard/admin-customers",
    label: "Customer Management",
    icon: Building,
    roles: ["admin"],
  },
  {
    href: "/dashboard/document-types",
    label: "Document Types",
    icon: FileType,
    roles: ["admin"],
  },
  {
    href: "/dashboard/document-requirements-business",
    label: "Document Requirements",
    icon: FileWarning,
    roles: ["admin"],
  },
  {
    href: "/dashboard/messages",
    label: "Messages",
    icon: MessageSquare,
    roles: ["customer", "relationship_manager", "analyst", "admin"],
  },
]

export function Sidebar({ userRole, userName, userCompany }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)

  const filteredNavItems = navItems.filter((item) => item.roles.includes(userRole))

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  const getRoleLabel = (role: UserRole) => {
    switch (role) {
      case "customer":
        return "Commercial Customer"
      case "relationship_manager":
        return "Relationship Manager"
      case "analyst":
        return "Analyst"
      case "admin":
        return "Administrator"
      default:
        return role
    }
  }

  return (
    <aside
      className={cn(
        "h-screen bg-sidebar text-sidebar-foreground flex flex-col transition-all duration-300 sticky top-0",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-sidebar-primary shrink-0" />
          {!collapsed && (
            <span className="text-lg font-semibold text-sidebar-foreground">
              Meridian Bank
            </span>
          )}
        </Link>
      </div>

      {/* User Info */}
      {!collapsed && (
        <div className="p-4 border-b border-sidebar-border">
          <div className="text-sm font-medium text-sidebar-foreground truncate">
            {userName}
          </div>
          <div className="text-xs text-sidebar-foreground/60 truncate">
            {getRoleLabel(userRole)}
          </div>
          {userCompany && (
            <div className="text-xs text-sidebar-primary mt-1 truncate">
              {userCompany}
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="text-sm">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors w-full"
        >
          {collapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm">Collapse</span>
            </>
          )}
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-foreground/70 hover:bg-destructive/20 hover:text-red-400 transition-colors w-full"
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span className="text-sm">Sign out</span>}
        </button>
      </div>
    </aside>
  )
}
