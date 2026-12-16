import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import * as XLSX from "xlsx";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { unwrap } from "@/lib/response";
import { errorDetails, errorMessage } from "@/lib/errors";
import { useT } from "@/store/useLangStore";

const DATE_COLUMNS = new Set(["licenseExpiryDate"]);
const NUMBER_COLUMNS = new Set(["lat", "lng", "maxSeats"]);
const ID_COLUMNS = new Set(["zoneId", "vehicleTypeId", "roleId"]);

const formatDate = (value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  }
  return value;
};

const normalizeValue = (column, value) => {
  if (value == null) return "";
  if (DATE_COLUMNS.has(column)) return formatDate(value);
  if (NUMBER_COLUMNS.has(column) && value !== "") {
    const number = Number(value);
    return Number.isFinite(number) ? number : value;
  }
  if (ID_COLUMNS.has(column) && value !== "") return String(value);
  return typeof value === "string" ? value.trim() : value;
};

export default function ImportRowsDialog({ open, onOpenChange, config }) {
  const queryClient = useQueryClient();
  const t = useT();
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState([]);
  const [validationError, setValidationError] = useState("");
  const [result, setResult] = useState(null);
  const [downloadPending, setDownloadPending] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const allowedColumns = useMemo(
    () => [...config.requiredColumns, ...(config.optionalColumns || [])],
    [config],
  );

  const reset = () => {
    setFileName("");
    setRows([]);
    setValidationError("");
    setResult(null);
    setDownloadError("");
  };

  const downloadTemplate = async () => {
    setDownloadPending(true);
    setDownloadError("");
    try {
      const response = await api.get(config.templateEndpoint, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = config.templateFileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setDownloadError(errorMessage(error) || t("Could not download the template."));
    } finally {
      setDownloadPending(false);
    }
  };

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  };

  const readFile = async (event) => {
    const file = event.target.files?.[0];
    setResult(null);
    setValidationError("");
    setRows([]);
    if (!file) return;

    setFileName(file.name);
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), {
        type: "array",
        cellDates: true,
      });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) throw new Error(t("The workbook does not contain a sheet."));

      const sheet = workbook.Sheets[sheetName];
      const matrix = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: "",
        raw: true,
      });
      const headers = matrix[0]?.map((header) => String(header));
      if (!headers?.length) throw new Error(t("The first row must contain column names."));

      const missing = config.requiredColumns.filter((column) => !headers.includes(column));
      const unknown = headers.filter((column) => !allowedColumns.includes(column));
      if (missing.length || unknown.length) {
        const details = [
          missing.length ? t("Missing required columns: {{columns}}", { columns: missing.join(", ") }) : "",
          unknown.length ? t("Unsupported columns: {{columns}}", { columns: unknown.join(", ") }) : "",
        ].filter(Boolean);
        throw new Error(details.join(". "));
      }

      const parsedRows = XLSX.utils
        .sheet_to_json(sheet, { defval: "", raw: true, blankrows: true })
        .map((row) =>
          Object.fromEntries(
            allowedColumns.map((column) => [
              column,
              normalizeValue(column, row[column]),
            ]),
          ),
        );

      if (parsedRows.length === 0) throw new Error(t("The sheet does not contain any rows."));
      if (parsedRows.length > 500) {
        throw new Error(t("The sheet contains {{count}} rows. The maximum is 500.", { count: parsedRows.length }));
      }

      setRows(parsedRows);
    } catch (error) {
      setValidationError(error?.message || t("Could not read this spreadsheet."));
    }
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(config.endpoint, { rows });
      return unwrap(response.data);
    },
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: [config.queryKey] });
    },
  });

  const error = mutation.error
    ? `${errorMessage(mutation.error)}${errorDetails(mutation.error) ? ` — ${errorDetails(mutation.error)}` : ""}`
    : "";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            {t("Import {{title}}", { title: t(config.title) })}
          </DialogTitle>
          <DialogDescription>
            {t("Upload one Excel worksheet with the exact column names below. The file stays on this device; only the JSON rows are sent.")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <div>
              <span className="font-semibold text-slate-700">{t("Required")}:</span>{" "}
              <span className="font-mono">{config.requiredColumns.join(", ")}</span>
            </div>
            {(config.optionalColumns || []).length > 0 && (
              <div>
                <span className="font-semibold text-slate-700">{t("Optional")}:</span>{" "}
                <span className="font-mono">{config.optionalColumns.join(", ")}</span>
              </div>
            )}
            <p className="text-slate-500">{t("Dates must use YYYY-MM-DD. Maximum 500 rows.")}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={downloadPending}
              onClick={downloadTemplate}
              className="w-fit gap-2 bg-white"
            >
              {downloadPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {t("Download template")}
            </Button>
          </div>

          {downloadError && (
            <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{downloadError}</span>
            </div>
          )}

          <Input
            type="file"
            accept=".xlsx,.xls"
            onChange={readFile}
            className="h-10 cursor-pointer bg-white"
          />

          {fileName && (
            <p className="text-sm text-slate-500">
              {fileName} · {rows.length ? t("{{count}} rows ready", { count: rows.length }) : t("No valid rows loaded")}
            </p>
          )}

          {validationError && (
            <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {error && (
            <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="space-y-3 rounded-xl border border-slate-200 p-4">
              <p className="font-semibold text-emerald-700">{t("{{count}} rows created", { count: result.created ?? 0 })}</p>
              {(result.failed || []).length > 0 && (
                <div className="max-h-48 overflow-y-auto space-y-2 text-sm">
                  {result.failed.map((failure) => (
                    <div key={failure.row} className="rounded-lg bg-red-50 p-3 text-red-700">
                      <strong>{t("Row {{row}}", { row: failure.row })}</strong>
                      <ul className="mt-1 list-disc ps-5">
                        {(failure.errors || []).map((item, index) => (
                          <li key={`${failure.row}-${item.field}-${index}`}>
                            {item.field ? `${t(item.field)}: ` : ""}
                            {item.message}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            {t("Close")}
          </Button>
          <Button
            disabled={!rows.length || mutation.isPending}
            onClick={() => mutation.mutate()}
            className="gap-2"
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {t("Import {{count}} rows", { count: rows.length || "" })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
