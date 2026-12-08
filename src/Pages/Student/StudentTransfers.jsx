import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { XCircle } from "lucide-react";
import { toast } from "sonner";
import api from "@/api/axios";
import GenericDataTable from "@/components/GenericDataTable";
import TableFilters from "@/components/TableFilters";
import PageTitle from "@/components/PageTitle";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { usePick } from "@/store/useLangStore";
import { errorDetails, errorMessage } from "@/lib/errors";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

const statusTone = {
  pending: "amber",
  accepted: "green",
  rejected: "red",
  canceled: "gray",
};

const filtersConfig = [
  {
    key: "status",
    label: "All statuses",
    type: "select",
    options: [
      { value: "pending", label: "Pending" },
      { value: "accepted", label: "Accepted" },
      { value: "rejected", label: "Rejected" },
      { value: "canceled", label: "Canceled" },
    ],
  },
];

export default function StudentTransfers() {
  const t = useT();
  const pick = usePick();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({});
  const [cancelTarget, setCancelTarget] = useState(null);

  const list = usePaginatedList(
    "student-transfers",
    `${API}/student-transfers`,
    filters,
  );

  const cancelMutation = useMutation({
    mutationFn: async (id) => {
      const { data } = await api.delete(`${API}/student-transfers/${id}`);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["student-transfers"] });
      toast.success(data?.message || "Transfer request canceled");
      setCancelTarget(null);
    },
    onError: (error) => {
      toast.error(errorMessage(error), { description: errorDetails(error) });
    },
  });

  const columns = [
    {
      id: "student",
      header: "Student",
      cell: ({ row }) => {
        const st = row.original.student;
        return (
          <div className="text-left">
            <div className="font-medium text-slate-800">{pick(st, "name") || "–"}</div>
            {st?.studentCode && (
              <div className="text-xs font-mono text-slate-400">
                {st.studentCode}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "fromOrganization",
      header: "From Organization",
      cell: ({ row }) =>
        pick(row.original.fromOrganization, "name") || "–",
    },
    {
      id: "placement",
      header: "Grade / Class",
      cell: ({ row }) =>
        `${row.original.grade || "–"} / ${row.original.classroom || "–"}`,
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
      id: "createdAt",
      header: "Requested At",
      cell: ({ row }) =>
        row.original.createdAt
          ? new Date(row.original.createdAt).toLocaleString()
          : "–",
    },
    {
      id: "decidedAt",
      header: "Decided At",
      cell: ({ row }) =>
        row.original.decidedAt
          ? new Date(row.original.decidedAt).toLocaleString()
          : "–",
    },
    {
      id: "cancelAction",
      header: "Actions",
      cell: ({ row }) =>
        row.original.status === "pending" ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => setCancelTarget(row.original)}
          >
            <XCircle className="h-4 w-4" />
            Cancel
          </Button>
        ) : (
          <span className="text-xs text-slate-400">–</span>
        ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <PageTitle
        title="Student Transfers"
        subtitle="Transfer requests sent to parents for students in other organizations"
      />

      <TableFilters filters={filtersConfig} value={filters} onChange={setFilters} />

      <GenericDataTable
        title="Transfer Requests"
        columns={columns}
        {...list.tableProps}
        queryKey="student-transfers"
        actions={false}
      />

      <AlertDialog
        open={!!cancelTarget}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Cancel transfer request?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("This will cancel the pending transfer request for")}{" "}
              <span className="font-semibold">
                {pick(cancelTarget?.student, "name") || t("this student")}
              </span>
              {t(". The student will remain in their current organization.")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelMutation.isPending}>
              {t("Keep")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                cancelMutation.mutate(cancelTarget.id);
              }}
              className="bg-red-600 hover:bg-red-700"
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? "Canceling..." : "Confirm Cancel"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
