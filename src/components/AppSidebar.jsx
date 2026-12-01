import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "react-router-dom";
import useSidebarStore from "@/store/useSidebarStore";
import useAuthStore from "@/store/useAuthStore";
import useLangStore from "@/store/useLangStore";
import { hasModulePermission } from "@/lib/permissions";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { HelpCircle, Home } from "lucide-react";

export function AppSidebar() {
  const { open } = useSidebar();
  const lang = useLangStore((s) => s.lang);
  const location = useLocation();
  const activeModule = useSidebarStore((s) => s.activeModule);
  const setActiveModule = useSidebarStore((s) => s.setActiveModule);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  // فلترة items بناءً على permissions اليوزر
  const permittedItems =
    activeModule?.items?.filter((item) =>
      hasModulePermission(user, item.module),
    ) || [];

  // إذا لم يكن هناك موديول نشط، لا تظهر الـ Sidebar
  if (!activeModule) return null;

  return (
    <Sidebar variant="sidebar" collapsible="icon" side={lang === "ar" ? "right" : "left"}>
      <SidebarHeader className="flex flex-col items-center py-4 gap-3">
        {/* Kidsero Logo */}
        {open && (
          <img
            src="/kidsero-logo.jpg"
            alt="Kidsero"
            className="w-20 h-20 object-contain rounded-2xl p-1"
          />
        )}
        <Button
          onClick={() => {
            setActiveModule(null);
            navigate("/");
          }}
          variant="outline"
          className={`w-full justify-start gap-3 transition-all duration-200 border-gray-200 text-gray-600 hover:bg-[#1D4E89] hover:text-[#29A8E0] ${
            !open ? "px-0 justify-center" : "px-3"
          }`}
          title="Back to home"
        >
          <Home size={18} className="shrink-0" />
          {open && <span className="text-sm font-medium">Back to home</span>}
        </Button>

        <h2 className="text-2xl font-black text-[#1D4E89]">
          {open ? activeModule.name : activeModule.name?.[0] || ""}
        </h2>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {permittedItems.map((item) => {
                const active =
                  location.pathname === item.url ||
                  location.pathname.startsWith(`${item.url}/`);

                // هنا نتعامل مع item.icon كـ Component مباشرة وليس كـ string[cite: 1]
                const IconComponent = item.icon;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild tooltip={item.title}>
                      <Link
                        to={item.url}
                        className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200 ${
                          active
                            ? "bg-[#1D4E89] text-white shadow-md font-bold"
                            : "text-gray-600 hover:bg-[#1D4E89] hover:text-[#29A8E0]"
                        }`}
                      >
                        {/* رندر الأيقونة مباشرة[cite: 1] */}
                        {IconComponent ? (
                          <IconComponent size={20} />
                        ) : (
                          <HelpCircle size={20} />
                        )}

                        {open && (
                          <span className="text-sm font-medium">
                            {item.title}
                          </span>
                        )}

                        {active && open && (
                          <span className="ms-auto w-2 h-2 rounded-full bg-white/70" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

    </Sidebar>
  );
}
