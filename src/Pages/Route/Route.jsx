import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

export default function RoutePage() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("routes");
  const list = usePaginatedList("routes", `${API}/route`);

  const columns = [
    { id: "name", header: "Route", cell: ({ row }) => pick(row.original, "routeName") },
    {
      id: "stops",
      header: "Stops",
      cell: ({ row }) => (
        <span className="max-w-xl whitespace-normal text-xs text-slate-500">
          {[...(row.original.pickupPoints || [])]
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((s) => pick(s, "pickupPointName"))
            .join(" → ") || "–"}
        </span>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Routes"
        columns={columns}
        {...list.tableProps}
        queryKey="routes"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/route` : undefined}
        onAdd={perms.add ? () => navigate("/routes/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/routes/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
