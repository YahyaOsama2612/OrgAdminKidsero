import { useParams } from "react-router-dom";
import { Controller } from "react-hook-form";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import StopsEditor from "@/components/StopsEditor";
import { FieldError } from "@/components/FormEffects";
import { Label } from "@/components/ui/label";
import { useRecord } from "@/hooks/useRecord";
import { dropBlank } from "@/lib/payload";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

const RouteAdd = () => {
  const t = useT();
  const { id } = useParams();
  const { record, isFetching } = useRecord("route", `${API}/route`, id);

  const fields = [
    { name: "routeName", label: "Route name (English)", required: true },
    { name: "routeNameAr", label: "Route name (Arabic)", dir: "rtl" },
  ];

  const initialData = record
    ? {
        ...record,
        pickupPoints: [...(record.pickupPoints || [])]
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((s) => ({ pickupPointId: String(s.pickupPointId) })),
      }
    : { pickupPoints: [] };

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="route"
      apiUrl={`${API}/route`}
      queryKey="routes"
      fields={fields}
      initialData={initialData}
      transformPayload={(data) => ({
        ...dropBlank({ routeName: data.routeName, routeNameAr: data.routeNameAr }),
        // `order` = track order (contract 2.13): unique, continuous 1, 2, 3, … by list position
        pickupPoints: (data.pickupPoints || []).map((s, i) => ({
          pickupPointId: s.pickupPointId,
          order: i + 1,
        })),
      })}
      onSuccessAction={() => window.history.back()}
    >
      {(form) => (
        <div className="space-y-2">
          <Label>{t("Stops, in track order")} <span className="text-destructive">*</span></Label>
          <Controller
            name="pickupPoints"
            control={form.control}
            rules={{
              validate: (v) =>
                (Array.isArray(v) && v.length > 0 && v.every((x) => x.pickupPointId)) ||
                t("Add at least one stop and choose a pickup point for every row."),
            }}
            render={({ field, fieldState }) => (
              <>
                <StopsEditor value={field.value} onChange={field.onChange} />
                <FieldError error={fieldState.error} />
              </>
            )}
          />
        </div>
      )}
    </AddPage>
  );
};

export default RouteAdd;
