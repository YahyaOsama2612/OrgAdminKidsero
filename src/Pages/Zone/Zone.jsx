import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import StatusBadge from "@/components/StatusBadge";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

export default function Zone() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("zones");
  const list = usePaginatedList("zones", `${API}/zones`);

  const columns = [
    { id: "name", header: "Zone", cell: ({ row }) => pick(row.original, "name") },
    { id: "type", header: "Type", cell: ({ row }) => <StatusBadge tone="blue">{row.original.zoneType}</StatusBadge> },
    {
      id: "coverage",
      header: "Coverage",
      cell: ({ row }) =>
        row.original.zoneType === "circle"
          ? `${row.original.coverageAreaRadius} m radius`
          : `${row.original.points?.length || 0} points`,
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Zones"
        columns={columns}
        {...list.tableProps}
        queryKey="zones"
        // zones are created by the super admin: edit only here
        actions={perms.edit}
        onEdit={perms.edit ? (row) => navigate(`/zones/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
