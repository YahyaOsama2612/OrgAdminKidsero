import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { PointMapPicker } from "@/components/MapPicker";
import { Label } from "@/components/ui/label";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import { dropBlank, onlyKeys, toFormValues } from "@/lib/payload";
import { unwrapList } from "@/lib/response";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

const KEYS = ["pickupPointName", "pickupPointNameAr", "address", "addressAr", "lat", "lng", "zoneId"];

const PickupPointAdd = () => {
  const t = useT();
  const { id } = useParams();
  const { record, isFetching } = useRecord("pickup-point", `${API}/pickup-points`, id);
  const { options: zones } = useOptions(`${API}/zones`);
  const { data: zonesList = [] } = useQuery({
    queryKey: ["zones-all-map"],
    queryFn: async () =>
      unwrapList((await api.get(`${API}/zones`, { params: { limit: 100 } })).data).items,
  });

  const fields = [
    { name: "pickupPointName", label: "Name (English)", required: true },
    { name: "pickupPointNameAr", label: "Name (Arabic)", dir: "rtl" },
    { name: "address", label: "Address (English)", required: true },
    { name: "addressAr", label: "Address (Arabic)", dir: "rtl" },
    { name: "lat", label: "Latitude", type: "number", required: true },
    { name: "lng", label: "Longitude", type: "number", required: true },
    { name: "zoneId", label: "Zone", type: "select", required: true, options: zones },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="pickup point"
      apiUrl={`${API}/pickup-points`}
      queryKey="pickup-points"
      fields={fields}
      initialData={toFormValues(record, { ids: ["zoneId"] })}
      transformPayload={(data) => dropBlank(onlyKeys(data, KEYS))}
      onSuccessAction={() => window.history.back()}
    >
      {(form) => {
        const lat = form.watch("lat");
        const lng = form.watch("lng");
        const zoneId = form.watch("zoneId");
        const selectedZone = zonesList.find((z) => String(z.id) === String(zoneId));

        return (
          <div className="space-y-2">
            <Label>{t("Location on Map")}</Label>
            <PointMapPicker
              lat={lat}
              lng={lng}
              zone={selectedZone}
              onChange={(coords) => {
                form.setValue("lat", coords.lat, { shouldValidate: true, shouldDirty: true });
                form.setValue("lng", coords.lng, { shouldValidate: true, shouldDirty: true });
              }}
            />
          </div>
        );
      }}
    </AddPage>
  );
};

export default PickupPointAdd;
