import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, FileText } from "lucide-react";
import api from "@/api/axios";
import GenericDataTable from "@/components/GenericDataTable";
import PageTitle from "@/components/PageTitle";
import StatusBadge from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useLangStore, { usePick, useT } from "@/store/useLangStore";
import useAuthStore from "@/store/useAuthStore";
import { unwrap } from "@/lib/response";
import { API } from "@/config/api";
import DocumentDialog from "@/components/invoice/DocumentDialog";
import InvoiceDocument from "@/components/invoice/InvoiceDocument";

// Organization invoices (contract 2.10): GET /invoice?startDate&endDate
export default function Invoices() {
  const pick = usePick();
  const t = useT();
  const [form, setForm] = useState({ startDate: "", endDate: "" });
  const [submitted, setSubmitted] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const lang = useLangStore((state) => state.lang);
  const user = useAuthStore((state) => state.user);
  const ready = !!(form.startDate && form.endDate);

  const { data: rows = [], isFetching } = useQuery({
    queryKey: ["invoices", submitted],
    queryFn: async () => {
      const d = unwrap((await api.get(`${API}/invoice`, { params: submitted })).data);
      return Array.isArray(d) ? d : d ? [d] : [];
    },
    enabled: !!submitted,
  });

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => unwrap((await api.get(`${API}/profile`)).data),
  });

  const columns = [
    { accessorKey: "invoiceNum", header: "Invoice" },
    { id: "org", header: "Organization", cell: ({ row }) => pick(row.original, "orgName") },
    { id: "period", header: "Period", cell: ({ row }) => `${row.original.startDate} ${t("to")} ${row.original.endDate}` },
    { id: "students", header: "Students", cell: ({ row }) => row.original.summary?.totalStudents ?? "–" },
    { id: "vehicles", header: "Vehicles", cell: ({ row }) => row.original.summary?.totalVehicles ?? "–" },
    { accessorKey: "cash", header: "Total" },
    { accessorKey: "remainingCash", header: "Remaining" },
    {
      id: "note",
      header: "Note",
      cell: ({ row }) => (
        <span className="block max-w-64 whitespace-pre-wrap text-start text-xs text-slate-500">
          {row.original.note || "–"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <StatusBadge tone={row.original.paidStatus === "paid" ? "green" : "amber"}>
          {row.original.paidStatus}
        </StatusBadge>
      ),
    },
    {
      id: "document",
      header: "Document",
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setSelectedInvoice(row.original)}
        >
          <FileText className="h-4 w-4" />
          View invoice
        </Button>
      ),
    },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <PageTitle title="Invoices" subtitle="Choose a date range" />

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="w-full sm:w-44 space-y-1">
          <Label className="text-xs text-slate-500">{t("From")}</Label>
          <Input type="date" className="h-10 bg-white" value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </div>
        <div className="w-full sm:w-44 space-y-1">
          <Label className="text-xs text-slate-500">{t("To")}</Label>
          <Input type="date" className="h-10 bg-white" value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </div>
        <Button className="h-10 gap-2" disabled={!ready || isFetching} onClick={() => setSubmitted({ ...form })}>
          <Eye className="h-4 w-4" /> {t("View invoices")}
        </Button>
      </div>

      {submitted ? (
        <GenericDataTable
          title="Results"
          columns={columns}
          data={rows}
          isLoading={isFetching}
          actions={false}
          sortByDate={false}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center text-sm text-slate-400">
          {t("Choose a date range to see invoices.")}
        </div>
      )}

      <DocumentDialog
        open={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        title={selectedInvoice?.invoiceNum || "Invoice"}
        lang={lang}
      >
        <InvoiceDocument
          invoice={selectedInvoice}
          billTo={profile}
          issuer={{ logo: user?.logo }}
          lang={lang}
        />
      </DocumentDialog>
    </div>
  );
}
