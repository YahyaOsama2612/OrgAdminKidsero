import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Banknote, History } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
import ImageCell from "@/components/ImageCell";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePermissions } from "@/hooks/usePermissions";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";
import RequestPayoutDialog from "./RequestPayoutDialog";

export default function FinancialDepartment() {
  const navigate = useNavigate();
  const pick = usePick();
  const perms = usePermissions("financial_departments");
  const list = usePaginatedList("financial-departments", `${API}/financial-departments`);
  const [payoutDept, setPayoutDept] = useState(null);

  const columns = [
    { id: "logo", header: "", cell: ({ row }) => <ImageCell src={row.original.logo} /> },
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="text-left">
          <div className="font-medium text-slate-800">{pick(row.original, "name")}</div>
          {row.original.nameAr && row.original.name !== row.original.nameAr && (
            <div className="text-xs text-slate-400">{row.original.nameAr}</div>
          )}
        </div>
      ),
    },
    { accessorKey: "phone", header: "Phone" },
    {
      id: "isOutsource",
      header: "Type",
      cell: ({ row }) => (
        <StatusBadge tone={row.original.isOutsource ? "blue" : "gray"}>
          {row.original.isOutsource ? "Outsource" : "In-house"}
        </StatusBadge>
      ),
    },
    {
      id: "availableBalance",
      header: "Available",
      cell: ({ row }) => (
        <span className="font-semibold text-emerald-700">
          {row.original.wallet?.availableBalance ?? 0}
        </span>
      ),
    },
    {
      id: "pendingPayout",
      header: "Pending Payout",
      cell: ({ row }) => (
        <span className="font-medium text-amber-700">
          {row.original.wallet?.pendingPayout ?? 0}
        </span>
      ),
    },
    {
      id: "payouts",
      header: "Payouts",
      cell: ({ row }) => {
        const dept = row.original;
        const canRequest = !dept.isOutsource && (dept.wallet?.availableBalance ?? 0) > 0;
        return (
          <div className="flex items-center justify-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              onClick={() => navigate(`/financial-departments/${dept.id}/payouts`)}
            >
              <History className="h-3.5 w-3.5" />
              History
            </Button>
            {!dept.isOutsource && (
              <Button
                variant="default"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                disabled={!canRequest}
                title={
                  canRequest
                    ? "Request payout to super admin"
                    : "No available balance"
                }
                onClick={() => setPayoutDept(dept)}
              >
                <Banknote className="h-3.5 w-3.5" />
                Payout
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <GenericDataTable
        title="Financial Departments"
        columns={columns}
        {...list.tableProps}
        queryKey="financial-departments"
        actions={perms.edit || perms.del}
        deleteApiUrl={perms.del ? `${API}/financial-departments` : undefined}
        onAdd={perms.add ? () => navigate("/financial-departments/add") : undefined}
        onEdit={
          perms.edit
            ? (row) => navigate(`/financial-departments/edit/${row.id}`)
            : undefined
        }
      />

      <RequestPayoutDialog
        department={payoutDept}
        open={!!payoutDept}
        onOpenChange={(open) => {
          if (!open) setPayoutDept(null);
        }}
      />
    </div>
  );
}
