import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

const filtersConfig = [
  { key: "zoneId", label: "All zones", type: "select", endpoint: `${API}/zones` },
];

export default function PickupPoint() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("pickup_points");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("pickup-points", `${API}/pickup-points`, filters);

  const columns = [
    { id: "name", header: "Name", cell: ({ row }) => pick(row.original, "pickupPointName") },
    { id: "address", header: "Address", cell: ({ row }) => pick(row.original, "address") || "–" },
    { id: "zone", header: "Zone", cell: ({ row }) => pick(row.original, "zoneName") || "–" },
    {
      id: "coords",
      header: "Coordinates",
      cell: ({ row }) => (
        <span className="font-mono text-xs">{row.original.lat}, {row.original.lng}</span>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Pickup Points"
        columns={columns}
        {...list.tableProps}
        queryKey="pickup-points"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/pickup-points` : undefined}
        onAdd={perms.add ? () => navigate("/pickup-points/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/pickup-points/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
