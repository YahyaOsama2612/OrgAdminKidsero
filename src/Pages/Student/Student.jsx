import { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import ImageCell from "@/components/ImageCell";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

const filtersConfig = [
  { key: "grade", label: "Grade", type: "text" },
  { key: "classroom", label: "Classroom", type: "text" },
  { key: "zoneId", label: "All zones", type: "select", endpoint: `${API}/zones` },
];

export default function Student() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("students");
  const [filters, setFilters] = useState({});
  const list = usePaginatedList("students", `${API}/students`, filters);

  const columns = [
    { id: "photo", header: "", cell: ({ row }) => <ImageCell src={row.original.studentImage} /> },
    { accessorKey: "studentCode", header: "Code" },
    { accessorKey: "name", header: "Name" },
    { accessorKey: "grade", header: "Grade" },
    { accessorKey: "classroom", header: "Class" },
    { id: "zone", header: "Zone", cell: ({ row }) => pick(row.original, "zoneName") || "–" },
    { accessorKey: "parentNum", header: "Parent" },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />
      <GenericDataTable
        title="Students"
        columns={columns}
        {...list.tableProps}
        queryKey="students"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/students` : undefined}
        onAdd={perms.add ? () => navigate("/students/add") : undefined}
        onEdit={perms.edit ? (row) => navigate(`/students/edit/${row.id}`) : undefined}
      />
    </div>
  );
}
