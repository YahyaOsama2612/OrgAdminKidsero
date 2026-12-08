import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Banknote } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import PageTitle from "@/components/PageTitle";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useRecord } from "@/hooks/useRecord";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePick, useT } from "@/store/useLangStore";
import { API } from "@/config/api";
import RequestPayoutDialog from "./RequestPayoutDialog";

const statusTone = {
  pending: "amber",
  approved: "green",
  rejected: "red",
};

const filtersConfig = [
  {
    key: "status",
    label: "All statuses",
    type: "select",
    options: [
      { value: "pending", label: "Pending" },
      { value: "approved", label: "Approved" },
      { value: "rejected", label: "Rejected" },
    ],
  },
];

export default function FinancialDepartmentPayouts() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pick = usePick();
  const t = useT();
  const [filters, setFilters] = useState({});
  const [dialogOpen, setDialogOpen] = useState(false);

  const { record: department, isFetching } = useRecord(
    "financial-department",
    `${API}/financial-departments`,
    id,
  );

  const list = usePaginatedList(
    `department-payouts-${id}`,
    `${API}/financial-departments/${id}/payouts`,
    filters,
  );

  const columns = [
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className="font-semibold text-slate-800">{row.original.amount}</span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge tone={statusTone[row.original.status] || "gray"}>
          {row.original.status}
        </StatusBadge>
      ),
    },
    {
      id: "requestedBy",
      header: "Requested By",
      cell: ({ row }) => row.original.requestedBy || "–",
    },
    {
      id: "note",
      header: "Note",
      cell: ({ row }) => row.original.note || "–",
    },
    {
      id: "createdAt",
      header: "Created At",
      cell: ({ row }) =>
        row.original.createdAt
          ? new Date(row.original.createdAt).toLocaleString()
          : "–",
    },
  ];

  if (isFetching) return <LoadingSpinner />;

  const available = department?.wallet?.availableBalance ?? 0;
  const pending = department?.wallet?.pendingPayout ?? 0;
  const canRequest = department && !department.isOutsource && available > 0;

  return (
    <div className="container mx-auto py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/financial-departments")}
            title={t("Back to Financial Departments")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <PageTitle
            title={
              department
                ? `${pick(department, "name")} — Payouts`
                : "Department Payouts"
            }
            subtitle={
              department
                ? `${department.isOutsource ? "Outsource" : "In-house"} · Available: ${available} · Pending: ${pending}`
                : undefined
            }
          />
        </div>

        {department && !department.isOutsource && (
          <Button
            className="gap-2"
            disabled={!canRequest}
            onClick={() => setDialogOpen(true)}
          >
            <Banknote className="h-4 w-4" />
            {t("Request Payout")}
          </Button>
        )}
      </div>

      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />

      <GenericDataTable
        title="Payouts"
        columns={columns}
        {...list.tableProps}
        queryKey={`department-payouts-${id}`}
        actions={false}
      />

      <RequestPayoutDialog
        department={department}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
