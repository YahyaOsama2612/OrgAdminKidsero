import { useEffect } from "react";
import { useLocation, useNavigate, Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "./AppSidebar";
import useSidebarStore from "@/store/useSidebarStore";
import useAuthStore from "@/store/useAuthStore";
import useLangStore, { pickValue, useT } from "@/store/useLangStore";
import { APP_NAME, HAS_PROFILE } from "@/config/api";
import { LogOut, ChevronLeft, UserCircle2, Languages } from "lucide-react";
import OrganizationLogo from "@/components/OrganizationLogo";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout() {
  const activeModule = useSidebarStore((state) => state.activeModule);
  const setActiveModule = useSidebarStore((state) => state.setActiveModule);
  const user = useAuthStore((state) => state.user);
  const setLogout = useAuthStore((state) => state.setLogout);
  const lang = useLangStore((state) => state.lang);
  const toggleLang = useLangStore((state) => state.toggleLang);
  const t = useT();

  const location = useLocation();
  const navigate = useNavigate();

  const role = pickValue(lang, user, "rolename");

  // Arabic switches the page direction (bilingual data, contract 0.9)
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  // وظيفة الرجوع للخلف
  const handleBack = () => {
    if (window.history.state && window.history.state.idx === 0) {
      navigate("/");
      setActiveModule(null);
    } else {
      navigate(-1);
    }
  };

  // تصفير الموديول عند الرجوع للهوم
  useEffect(() => {
    if (location.pathname === "/") {
      setActiveModule(null);
    }
  }, [location.pathname, setActiveModule]);

  return (
    <TooltipProvider delayDuration={0}>
      <SidebarProvider>
        {/* Sidebar */}
        {activeModule && <AppSidebar />}

        <main className="relative flex flex-col flex-1 min-w-0 max-h-screen overflow-hidden bg-background">
          {/* Header */}
          <header className="flex-none sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex items-center justify-between p-4 h-16">
              {/* Left Section */}
              <div className="flex items-center gap-4 overflow-hidden">
                {activeModule && <SidebarTrigger className="shrink-0" />}

                <div className="flex items-center gap-3 truncate">
                  {!activeModule && (
                    <div className="w-1 h-5 bg-primary rounded-full shrink-0" />
                  )}

                  {activeModule ? (
                    <div className="flex items-center gap-2 overflow-hidden">
                      <button
                        onClick={handleBack}
                        className="p-1.5 rounded-md hover:bg-accent shrink-0 transition-colors group/back"
                        title={t("Go back")}
                      >
                        <ChevronLeft
                          size={18}
                          className="text-muted-foreground group-hover/back:text-primary transition-transform group-hover/back:-translate-x-0.5 rtl:rotate-180"
                        />
                      </button>

                      <div className="h-4 w-[1px] bg-border shrink-0" />

                      <span className="font-bold text-lg tracking-tight text-slate-800 dark:text-slate-100 truncate">
                        {t(activeModule.name)}
                      </span>
                    </div>
                  ) : (
                    <span className="font-bold text-lg tracking-tight text-slate-800 dark:text-slate-100">
                      {t("Home")}
                    </span>
                  )}
                </div>
              </div>

              {/* Logo */}
              <div>
                <button
                  onClick={() => {
                    setActiveModule(null);
                    navigate("/");
                  }}
                  className="flex items-center gap-2"
                >
                  <OrganizationLogo
                    src={user?.logo}
                    alt={user?.username || "Organization"}
                    className="h-8 w-8 rounded-lg object-cover"
                  />
                  <span className="hidden sm:flex flex-col items-start leading-tight">
                    <span className="text-lg font-black text-slate-800">
                      {user?.username || "Kidsero"}
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">{t(APP_NAME)}</span>
                  </span>
                </button>
              </div>

              {/* Right Section: Language & Profile */}
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleLang}
                  className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-slate-600 hover:bg-accent hover:text-primary transition-colors"
                  title={t("Switch language")}
                >
                  <Languages size={18} />
                  <span>{lang === "en" ? "العربية" : "English"}</span>
                </button>

                {/* Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="rounded-full p-1 hover:bg-accent transition-colors">
                      <UserCircle2
                        size={36}
                        className="text-slate-600 hover:text-primary transition-colors"
                      />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-56 rounded-xl">
                    <DropdownMenuLabel className="flex flex-col">
                      <span className="truncate">{user?.username || user?.email}</span>
                      {role && (
                        <span className="text-xs font-normal text-muted-foreground">{role}</span>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {HAS_PROFILE && (
                      <DropdownMenuItem
                        onClick={() => navigate("/profile")}
                        className="cursor-pointer flex items-center gap-2"
                      >
                        <UserCircle2 size={16} />
                        <span>{t("Profile")}</span>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuItem
                      onClick={setLogout}
                      className="cursor-pointer flex items-center gap-2 text-red-600 focus:text-red-600"
                    >
                      <LogOut size={16} />
                      <span>{t("Log out")}</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="flex-1 overflow-auto bg-slate-50/30 dark:bg-transparent">
            <div className="p-6 h-full">
              <Outlet />
            </div>
          </div>
        </main>
      </SidebarProvider>
    </TooltipProvider>
  );
}
