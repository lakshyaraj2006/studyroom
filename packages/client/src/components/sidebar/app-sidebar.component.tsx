import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator
} from "@/components/ui/sidebar"

import { NavLink, useNavigate } from "react-router-dom"
import { SidebarUserDropdown } from "./user-dropdown-sidebar"
import { navLinks } from "../navbar.component"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "../ui/button"
import { Compass, Home, Info, LogInIcon, Mail, Plus, Sparkles } from "lucide-react"

const linkIcons: Record<string, React.ReactNode> = {
  "/": <Home className="w-4 h-4" />,
  "/about": <Info className="w-4 h-4" />,
  "/rooms": <Compass className="w-4 h-4" />,
  "/contact": <Mail className="w-4 h-4" />,
};

export function AppSidebar() {
  const { authToken } = useAuth();
  const navigate = useNavigate();

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-violet-500 to-cyan-500 text-white shadow-sm">
            <Sparkles size={16} />
          </div>
          <span className="font-display text-lg font-bold tracking-tight">
            Study<span className="text-gradient-studio">Room</span>
          </span>
        </div>
      </SidebarHeader>

      <SidebarSeparator className="mx-0" />

      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarMenu className="space-y-1">
            {navLinks.map((item, idx) => (
              <SidebarMenuItem key={idx + 2}>
                <SidebarMenuButton asChild>
                  <NavLink
                    to={item.href}
                    end={item.href === "/"}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      }`
                    }
                  >
                    {linkIcons[item.href]}
                    <span>{item.name}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}

            {authToken && (
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink
                    to="/rooms/add"
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                        isActive
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      }`
                    }
                  >
                    <Plus className="w-4 h-4 text-primary" />
                    <span>New Study Room</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator className="mx-0" />
      <SidebarFooter className="p-3">
        {authToken ? (
          <SidebarUserDropdown />
        ) : (
          <Button
            onClick={() => navigate("/auth/signin")}
            className="w-full flex items-center justify-center gap-2 cursor-pointer rounded-xl bg-gradient-to-r from-primary to-violet-600"
          >
            <LogInIcon size={16} />
            <span>Sign In</span>
          </Button>
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
