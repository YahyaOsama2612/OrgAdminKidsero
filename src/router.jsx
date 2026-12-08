import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
import Layout from "./components/Layout";
import Home from "./Pages/Home";
import NotFound from "./Pages/NotFound";
import Dashboard from "./Pages/Dashboard/Dashboard";
import Trip from "./Pages/Trip/Trip";
import TripAdd from "./Pages/Trip/TripAdd";
import TripTrack from "./Pages/Trip/TripTrack";
import RoutePage from "./Pages/Route/Route";
import RouteAdd from "./Pages/Route/RouteAdd";
import PickupPoint from "./Pages/PickupPoint/PickupPoint";
import PickupPointAdd from "./Pages/PickupPoint/PickupPointAdd";
import Zone from "./Pages/Zone/Zone";
import ZoneAdd from "./Pages/Zone/ZoneAdd";
import Student from "./Pages/Student/Student";
import StudentAdd from "./Pages/Student/StudentAdd";
import StudentTransfers from "./Pages/Student/StudentTransfers";
import Driver from "./Pages/Driver/Driver";
import DriverAdd from "./Pages/Driver/DriverAdd";
import Coordinator from "./Pages/Coordinator/Coordinator";
import CoordinatorAdd from "./Pages/Coordinator/CoordinatorAdd";
import Vehicle from "./Pages/Vehicle/Vehicle";
import VehicleAdd from "./Pages/Vehicle/VehicleAdd";
import Invoices from "./Pages/Invoices/Invoices";
import FinancialDepartment from "./Pages/FinancialDepartment/FinancialDepartment";
import FinancialDepartmentAdd from "./Pages/FinancialDepartment/FinancialDepartmentAdd";
import FinancialDepartmentPayouts from "./Pages/FinancialDepartment/FinancialDepartmentPayouts";
import Role from "./Pages/Role/Role";
import RoleAdd from "./Pages/Role/RoleAdd";
import Admin from "./Pages/Admins/Admin";
import AdminAdd from "./Pages/Admins/AdminAdd";
import Profile from "./Pages/Profile/Profile";

// list + add + edit routes for one resource
const crud = (path, List, Add) => [
  { path, element: <List /> },
  { path: `${path}/add`, element: <Add /> },
  { path: `${path}/edit/:id`, element: <Add /> },
];

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true, // Home (module cards) on "/"
        element: <Home />,
      },
      {
        path: "dashboard",
        element: <Dashboard />,
      },
      ...crud("trips", Trip, TripAdd),
      {
        path: "trips/:id/track",
        element: <TripTrack />,
      },
      ...crud("routes", RoutePage, RouteAdd),
      ...crud("pickup-points", PickupPoint, PickupPointAdd),
      // zones are created by the super admin; organizations can only edit them
      { path: "zones", element: <Zone /> },
      { path: "zones/edit/:id", element: <ZoneAdd /> },
      ...crud("students", Student, StudentAdd),
      {
        path: "student-transfers",
        element: <StudentTransfers />,
      },
      ...crud("drivers", Driver, DriverAdd),
      ...crud("coordinators", Coordinator, CoordinatorAdd),
      ...crud("vehicles", Vehicle, VehicleAdd),
      {
        path: "invoices",
        element: <Invoices />,
      },
      ...crud("financial-departments", FinancialDepartment, FinancialDepartmentAdd),
      {
        path: "financial-departments/:id/payouts",
        element: <FinancialDepartmentPayouts />,
      },
      ...crud("roles", Role, RoleAdd),
      ...crud("admins", Admin, AdminAdd),
      {
        path: "profile",
        element: <Profile />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
export default router;
