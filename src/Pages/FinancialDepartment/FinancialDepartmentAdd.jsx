import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { dropEmpty, onlyKeys, prepareImages } from "@/lib/payload";
import { API } from "@/config/api";

const KEYS = ["name", "nameAr", "phone", "password", "isOutsource", "logo"];

export default function FinancialDepartmentAdd() {
  const { id } = useParams();
  const { record, isFetching } = useRecord(
    "financial-department",
    `${API}/financial-departments`,
    id,
  );

  const fields = [
    { name: "name", label: "Name (EN)", required: true },
    { name: "nameAr", label: "Name (AR)", dir: "rtl", required: true },
    {
      name: "phone",
      label: "Phone (used to sign in)",
      type: "tel",
      required: true,
    },
    {
      name: "password",
      label: "Password",
      type: "password",
      requiredOnCreate: true,
    },
    {
      name: "isOutsource",
      label: "Outsource (department requests payouts itself)",
      type: "switch",
    },
    {
      name: "logo",
      label: "Logo",
      type: "file",
      accept: "image/jpeg,image/png",
      maxSizeMB: 5,
    },
  ];

  if (isFetching) return <LoadingSpinner />;

  const initialData = record
    ? { ...record, password: "", isOutsource: !!record.isOutsource }
    : { isOutsource: false };

  return (
    <AddPage
      title="financial department"
      apiUrl={`${API}/financial-departments`}
      queryKey="financial-departments"
      fields={fields}
      initialData={initialData}
      transformPayload={(data) =>
        prepareImages(
          dropEmpty(onlyKeys(data, KEYS), ["password"]),
          ["logo"],
        )
      }
      onSuccessAction={() => window.history.back()}
    >
      {record && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 flex flex-wrap gap-6">
          <div>
            Available Balance:{" "}
            <span className="font-semibold text-emerald-700">
              {record.wallet?.availableBalance ?? 0}
            </span>
          </div>
          <div>
            Pending Payout:{" "}
            <span className="font-semibold text-amber-700">
              {record.wallet?.pendingPayout ?? 0}
            </span>
          </div>
          {(record.wallet?.pendingPayout ?? 0) > 0 && (
            <div className="text-xs text-amber-700">
              Note: Outsource setting cannot be changed while there is a pending payout.
            </div>
          )}
        </div>
      )}
    </AddPage>
  );
}
