import { useState } from "react";
import { useParams } from "react-router-dom";
import { Controller } from "react-hook-form";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/FormEffects";
import { LatLngInput, PointsEditor } from "@/components/ZoneEditors";
import { ZoneMapPicker } from "@/components/MapPicker";
import { useRecord } from "@/hooks/useRecord";
import { dropBlank, onlyKeys } from "@/lib/payload";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

const ZONE_TYPES = [
  { value: "circle", label: "Circle" },
  { value: "polygon", label: "Polygon" },
];
const KEYS = ["name", "nameAr", "zoneType", "centerOfCoverageArea", "coverageAreaRadius", "points"];
const filled = (p) => p && p.lat !== "" && p.lng !== "" && p.lat != null && p.lng != null;

// Zones (contract 1.14): circle = centre + radius in metres, polygon = 3+ points
const ZoneAdd = () => {
  const t = useT();
  const { id } = useParams();
  const { record, isFetching } = useRecord("zone", `${API}/zones`, id);
  const [selectedType, setSelectedType] = useState();
  const zoneType = selectedType ?? record?.zoneType ?? "";

  const fields = [
    { name: "name", label: "Zone name (English)", required: true },
    { name: "nameAr", label: "Zone name (Arabic)", dir: "rtl" },
    { name: "zoneType", label: "Zone type", type: "select", required: true, options: ZONE_TYPES, onChange: setSelectedType },
    ...(zoneType === "circle"
      ? [{ name: "coverageAreaRadius", label: "Radius (meters)", type: "number", required: true }]
      : []),
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="zone"
      apiUrl={`${API}/zones`}
      queryKey="zones"
      fields={fields}
      initialData={record}
      transformPayload={(data) => {
        const body = dropBlank(onlyKeys(data, KEYS));
        return body.zoneType === "circle"
          ? { ...body, points: null }
          : { ...body, centerOfCoverageArea: null, coverageAreaRadius: null };
      }}
      onSuccessAction={() => window.history.back()}
    >
      {(form) => {
        const watchedCenter = form.watch("centerOfCoverageArea");
        const watchedRadius = form.watch("coverageAreaRadius");
        const watchedPoints = form.watch("points");

        if (zoneType === "circle") {
          return (
            <div className="space-y-4">
              <ZoneMapPicker
                zoneType="circle"
                center={watchedCenter}
                radius={watchedRadius}
                onCenterChange={(coords) =>
                  form.setValue("centerOfCoverageArea", coords, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />
              <div className="space-y-2">
                <Label>{t("Centre point")} <span className="text-destructive">*</span></Label>
                <Controller
                  name="centerOfCoverageArea"
                  control={form.control}
                  rules={{ validate: (v) => filled(v) || t("Enter the centre latitude and longitude") }}
                  render={({ field, fieldState }) => (
                    <>
                      <LatLngInput value={field.value} onChange={field.onChange} />
                      <FieldError error={fieldState.error} />
                    </>
                  )}
                />
              </div>
            </div>
          );
        }

        if (zoneType === "polygon") {
          return (
            <div className="space-y-4">
              <ZoneMapPicker
                zoneType="polygon"
                points={watchedPoints}
                onPointsChange={(pts) =>
                  form.setValue("points", pts, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />
              <div className="space-y-2">
                <Label>{t("Polygon points")} <span className="text-destructive">*</span></Label>
                <Controller
                  name="points"
                  control={form.control}
                  rules={{
                    validate: (v) =>
                      (Array.isArray(v) && v.length >= 3 && v.every(filled)) ||
                      t("Enter at least 3 complete points"),
                  }}
                  render={({ field, fieldState }) => (
                    <>
                      <PointsEditor value={field.value} onChange={field.onChange} />
                      <FieldError error={fieldState.error} />
                    </>
                  )}
                />
              </div>
            </div>
          );
        }

        return null;
      }}
    </AddPage>
  );
};

export default ZoneAdd;
