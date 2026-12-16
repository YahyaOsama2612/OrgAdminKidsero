import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import ImageCell from "@/components/ImageCell";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";
import { IMPORT_CONFIGS } from "@/config/imports";

const filtersConfig = [
  { key: "vehicleTypeId", label: "All types", type: "select", endpoint: `${API}/vehicles/types` },
];

export default function Vehicle() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("vehicles");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("vehicles", `${API}/vehicles`, filters);

  const columns = [
    { id: "photo", header: "", cell: ({ row }) => <ImageCell src={row.original.busImage} /> },
    { accessorKey: "busNum", header: "Bus" },
    { accessorKey: "plateNum", header: "Plate" },
    { id: "type", header: "Type", cell: ({ row }) => pick(row.original, "vehicleTypeName") || "–" },
    { accessorKey: "maxSeats", header: "Seats" },
    { accessorKey: "licenseExpiryDate", header: "License expires" },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Vehicles"
        columns={columns}
        {...list.tableProps}
        queryKey="vehicles"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/vehicles` : undefined}
        onAdd={perms.add ? () => navigate("/vehicles/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/vehicles/edit/${row.id}`) : undefined}
        importConfig={perms.add ? IMPORT_CONFIGS.vehicles : undefined}
      />
    </div>
  );
}
