import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPinned } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick, useT } from "@/store/useLangStore";
import { RIDE_TYPES, TRIP_STATUSES, TRIP_STATUS_TONES } from "@/config/options";
import { API } from "@/config/api";
import TripHeatmap from "@/components/TripHeatmap";

const filtersConfig = [
  { key: "status", label: "All statuses", type: "select", options: TRIP_STATUSES },
  { key: "rideType", label: "All ride types", type: "select", options: RIDE_TYPES },
  { key: "driverId", label: "All drivers", type: "select", endpoint: `${API}/drivers`, optionLabel: (o, pick) => pick(o, "name") },
  { key: "vehicleId", label: "All vehicles", type: "select", endpoint: `${API}/vehicles`, optionLabel: (o) => `Bus ${o.busNum}` },
  { key: "startDate", label: "Starts after", type: "date" },
  { key: "endDate", label: "Ends before", type: "date" },
];

const schedule = (r, t) =>
  `${r.startDate}${r.endDate ? ` ${t("to")} ${r.endDate}` : r.repeatType === "unlimited" ? ` ${t("onward")}` : ""} ${t("at")} ${r.startTime}`;

export default function Trip() {
  const navigate = useNavigate();
  const pick = usePick();
  const t = useT();
  const perms = usePermissions("trips");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("trips", `${API}/trips`, filters);

  const columns = [
    { id: "name", header: "Trip", cell: ({ row }) => pick(row.original, "rideName") },
    { id: "rideType", header: "Type", cell: ({ row }) => <StatusBadge tone="blue">{row.original.rideType}</StatusBadge> },
    { id: "schedule", header: "Schedule", cell: ({ row }) => schedule(row.original, t) },
    { id: "driver", header: "Driver", cell: ({ row }) => pick(row.original.driver, "name") || "–" },
    { id: "vehicle", header: "Vehicle", cell: ({ row }) => (row.original.vehicle ? `Bus ${row.original.vehicle.busNum}` : "–") },
    { id: "students", header: "Students", cell: ({ row }) => row.original.students?.length ?? "–" },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge tone={TRIP_STATUS_TONES[row.original.status]}>{row.original.status}</StatusBadge>
      ),
    },
    {
      // Track is available once the trip has started (409 while notStarted)
      id: "track",
      header: "Track",
      cell: ({ row }) =>
        ["inProgress", "finished"].includes(row.original.status) ? (
          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            onClick={() => navigate(`/trips/${row.original.id}/track`)}
          >
            <MapPinned className="h-4 w-4" /> Track
          </Button>
        ) : (
          <span className="text-slate-300">–</span>
        ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <TripHeatmap />
      <GenericDataTable
        title="Trips"
        columns={columns}
        {...list.tableProps}
        queryKey="trips"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/trips` : undefined}
        onAdd={perms.add ? () => navigate("/trips/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/trips/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
