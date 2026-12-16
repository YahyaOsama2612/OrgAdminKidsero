import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftRight } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import ImageCell from "@/components/ImageCell";
import { Button } from "@/components/ui/button";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";
import { IMPORT_CONFIGS } from "@/config/imports";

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
    { id: "name", header: "Name", cell: ({ row }) => pick(row.original, "name") || "–" },
    { accessorKey: "grade", header: "Grade" },
    { accessorKey: "classroom", header: "Class" },
    { id: "zone", header: "Zone", cell: ({ row }) => pick(row.original, "zoneName") || "–" },
    { accessorKey: "parentNum", header: "Parent" },
    { accessorKey: "parentNum2", header: "Parent 2" },

    {
      id: "walletBalance",
      header: "Wallet",
      cell: ({ row }) => (
        <span className="font-semibold text-emerald-700">
          {row.original.walletBalance ?? 0}
        </span>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => navigate("/student-transfers")}
        >
          <ArrowLeftRight className="h-4 w-4" />
          Transfer Requests
        </Button>
      </div>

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
        importConfig={perms.add ? IMPORT_CONFIGS.students : undefined}
      />

    </div>
  );
}
