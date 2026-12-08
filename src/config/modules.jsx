import {
  LayoutDashboard,
  Route as RouteIcon,
  CalendarClock,
  MapPinned,
  Map,
  Users,
  GraduationCap,
  UserRound,
  UserCheck,
  Bus,
  Building2,
  ReceiptText,
  ShieldCheck,
  UserCog,
  UserCircle2,
  Landmark,
  ArrowLeftRight,
} from "lucide-react";

// Single registry for the Organization panel: drives the Home cards AND the sidebar.
// `module` = permission name from GET /role/permissions (no module = always visible).
export const modules = [
  {
    name: "Dashboard",
    key: "dashboard",
    icon: LayoutDashboard,
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    name: "Operations",
    key: "operations",
    icon: RouteIcon,
    items: [
      { title: "Trips", url: "/trips", icon: CalendarClock, module: "trips" },
      { title: "Routes", url: "/routes", icon: RouteIcon, module: "routes" },
      { title: "Pickup Points", url: "/pickup-points", icon: MapPinned, module: "pickup_points" },
      { title: "Zones", url: "/zones", icon: Map, module: "zones" },
    ],
  },
  {
    name: "People",
    key: "people",
    icon: Users,
    items: [
      { title: "Students", url: "/students", icon: GraduationCap, module: "students" },
      { title: "Student Transfers", url: "/student-transfers", icon: ArrowLeftRight, module: "students" },
      { title: "Drivers", url: "/drivers", icon: UserRound, module: "drivers" },
      { title: "Coordinators", url: "/coordinators", icon: UserCheck, module: "coordinators" },
    ],
  },
  {
    name: "Fleet",
    key: "fleet",
    icon: Bus,
    items: [
      { title: "Vehicles", url: "/vehicles", icon: Bus, module: "vehicles" },
    ],
  },
  {
    name: "Account",
    key: "account",
    icon: Building2,
    items: [
      { title: "Invoices", url: "/invoices", icon: ReceiptText, module: "invoices" },
      { title: "Financial Departments", url: "/financial-departments", icon: Landmark, module: "financial_departments" },
      { title: "Roles", url: "/roles", icon: ShieldCheck, module: "roles" },
      { title: "Admins", url: "/admins", icon: UserCog, module: "admins" },
      { title: "Profile", url: "/profile", icon: UserCircle2 },
    ],
  },
];
