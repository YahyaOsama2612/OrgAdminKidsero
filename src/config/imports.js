import { API } from "./api";

export const IMPORT_CONFIGS = {
  students: {
    title: "students",
    endpoint: `${API}/students/import`,
    templateEndpoint: `${API}/students/template`,
    templateFileName: "students-import-template.xlsx",
    requiredColumns: ["name", "grade", "classroom", "zoneId", "parentNum"],
    optionalColumns: ["parentNum2"],
  },
  drivers: {
    title: "drivers",
    endpoint: `${API}/drivers/import`,
    templateEndpoint: `${API}/drivers/template`,
    templateFileName: "drivers-import-template.xlsx",
    requiredColumns: ["name", "phone", "password", "nationalId", "licenseExpiryDate"],
  },
  coordinators: {
    title: "coordinators",
    endpoint: `${API}/coordinators/import`,
    templateEndpoint: `${API}/coordinators/template`,
    templateFileName: "coordinators-import-template.xlsx",
    requiredColumns: ["name", "phone", "password", "nationalId"],
  },
  vehicles: {
    title: "vehicles",
    endpoint: `${API}/vehicles/import`,
    templateEndpoint: `${API}/vehicles/template`,
    templateFileName: "vehicles-import-template.xlsx",
    requiredColumns: ["busNum", "plateNum", "maxSeats", "licenseExpiryDate", "vehicleTypeId"],
  },
  pickupPoints: {
    title: "pickup points",
    endpoint: `${API}/pickup-points/import`,
    templateEndpoint: `${API}/pickup-points/template`,
    templateFileName: "pickup-points-import-template.xlsx",
    requiredColumns: ["pickupPointName", "address", "lat", "lng", "zoneId"],
    optionalColumns: ["pickupPointNameAr", "addressAr"],
  },
  admins: {
    title: "admins",
    endpoint: `${API}/admin/import`,
    templateEndpoint: `${API}/admin/template`,
    templateFileName: "admin-import-template.xlsx",
    requiredColumns: ["name", "email", "password", "roleId"],
  },
};
