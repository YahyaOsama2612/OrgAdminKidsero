import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import ImageCell from "@/components/ImageCell";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";
import { IMPORT_CONFIGS } from "@/config/imports";

export default function Coordinator() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("coordinators");
  const list = usePaginatedList("coordinators", `${API}/coordinators`);

  const columns = [
    { id: "photo", header: "", cell: ({ row }) => <ImageCell src={row.original.driverImage} /> },
    { id: "name", header: "Name", cell: ({ row }) => pick(row.original, "name") || "–" },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "nationalId", header: "National ID" },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Coordinators"
        columns={columns}
        {...list.tableProps}
        queryKey="coordinators"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/coordinators` : undefined}
        onAdd={perms.add ? () => navigate("/coordinators/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/coordinators/edit/${row.id}`) : undefined}
        importConfig={perms.add ? IMPORT_CONFIGS.coordinators : undefined}
      />
    </div>
  );
}
