"use client"

import * as React from "react"
import Link from "next/link"
import { Logo } from "@/components/Logo"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useRole } from "@/app/context/RoleContext"
import { getDashboardNavigation } from "@/components/dashboard-navigation"

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  onViewChange?: (view: string) => void
  currentView?: string
}

export function AppSidebar({ onViewChange, currentView, ...props }: AppSidebarProps) {
  const { user } = useRole()
  
  const isTeacher = user?.role === 'teacher'
  const isSuperuser = user?.isSuperuser || false
  const { primary, overflow } = getDashboardNavigation({ isTeacher, isSuperuser })

  const userData = {
    name: user?.name || "Felhasználó",
    email: user?.email || "",
    avatar: user?.avatar || "/avatars/default.jpg",
  }

  const navItems = [...primary, ...overflow]

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link href="/">
                <Logo className="!size-5 shrink-0" />
                <span className="text-base font-semibold"><h1>Igazoláskezelő</h1></span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain 
          items={navItems} 
          onViewChange={onViewChange}
          currentView={currentView}
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}
