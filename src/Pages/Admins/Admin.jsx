import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";
import { IMPORT_CONFIGS } from "@/config/imports";

export default function Admin() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("admins");
  const list = usePaginatedList("admins", `${API}/admin`);

  const columns = [
    { id: "name", header: "Name", cell: ({ row }) => pick(row.original, "name") || "–" },
    { accessorKey: "email", header: "Email" },
    {
      id: "role",
      header: "Role",
      cell: ({ row }) => (
        <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-700">
          {pick(row.original, "roleName") || "N/A"}
        </span>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Admins"
        columns={columns}
        {...list.tableProps}
        queryKey="admins"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/admin` : undefined}
        onAdd={perms.add ? () => navigate("/admins/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/admins/edit/${row.id}`) : undefined}
        importConfig={perms.add ? IMPORT_CONFIGS.admins : undefined}
      />
    </div>
  );
}
