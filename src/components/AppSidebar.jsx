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
import useLangStore, { useT } from "@/store/useLangStore";
import { hasModulePermission } from "@/lib/permissions";
import { useNavigate } from "react-router-dom";
import { HelpCircle, Home } from "lucide-react";
import OrganizationLogo from "@/components/OrganizationLogo";

const menuItemClass =
  "flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200";
const inactiveMenuItemClass =
  "text-gray-600 hover:bg-[#1D4E89] hover:text-[#29A8E0]";

export function AppSidebar() {
  const { open } = useSidebar();
  const lang = useLangStore((s) => s.lang);
  const t = useT();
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
        {open && (
          <OrganizationLogo
            src={user?.logo}
            alt={user?.username || "Organization"}
            className="w-20 h-20 object-contain rounded-2xl p-1"
          />
        )}
        <SidebarMenuButton asChild tooltip={t("Back to home")}>
          <button
            type="button"
            onClick={() => {
              setActiveModule(null);
              navigate("/");
            }}
            className={`${menuItemClass} ${inactiveMenuItemClass}`}
          >
            <Home size={18} className="shrink-0" />
            {open && <span className="text-sm font-medium">{t("Back to home")}</span>}
          </button>
        </SidebarMenuButton>

        <h2 className="text-2xl font-black text-[#1D4E89]">
          {open ? t(activeModule.name) : t(activeModule.name)?.[0] || ""}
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
                    <SidebarMenuButton
                      asChild
                      tooltip={{
                        children: t(item.title),
                        className: "whitespace-nowrap",
                      }}
                    >
                      <Link
                        to={item.url}
                        className={`${menuItemClass} ${
                          active
                            ? "bg-[#1D4E89] text-white shadow-md font-bold"
                            : inactiveMenuItemClass
                        }`}
                      >
                        {/* رندر الأيقونة مباشرة[cite: 1] */}
                        {IconComponent ? (
                          <IconComponent size={20} />
                        ) : (
                          <HelpCircle size={20} />
                        )}

                        {open && (
                          <span className="whitespace-nowrap text-[13px] font-medium">
                            {t(item.title)}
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
