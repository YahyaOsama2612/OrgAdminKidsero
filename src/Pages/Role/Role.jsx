import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

export default function Role() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("roles");
  const list = usePaginatedList("roles", `${API}/role`);

  const columns = [
    { id: "name", header: "Role", cell: ({ row }) => pick(row.original, "name") },
    {
      id: "permissions",
      header: "Permissions",
      cell: ({ row }) => (
        <span className="max-w-md whitespace-normal text-xs text-slate-500">
          {(row.original.permissions || []).map((p) => p.name).join(", ") || "–"}
        </span>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Roles"
        columns={columns}
        {...list.tableProps}
        queryKey="roles"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/role` : undefined}
        onAdd={perms.add ? () => navigate("/roles/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/roles/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
