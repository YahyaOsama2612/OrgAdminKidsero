import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import ImageCell from "@/components/ImageCell";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { API } from "@/config/api";

export default function Driver() {
  const navigate = useNavigate();
  const perms = usePermissions("drivers");
  const list = usePaginatedList("drivers", `${API}/drivers`);

  const columns = [
    { id: "photo", header: "", cell: ({ row }) => <ImageCell src={row.original.driverImage} /> },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "phone", header: "Phone" },
    { accessorKey: "nationalId", header: "National ID" },
    { accessorKey: "licenseExpiryDate", header: "License expires" },
  ];

  return (
    <div className="container mx-auto py-10">
      <GenericDataTable
        title="Drivers"
        columns={columns}
        {...list.tableProps}
        queryKey="drivers"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/drivers` : undefined}
        onAdd={perms.add ? () => navigate("/drivers/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/drivers/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
