import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import { dropBlank, onlyKeys, toFormValues } from "@/lib/payload";
import { API } from "@/config/api";

const KEYS = ["pickupPointName", "pickupPointNameAr", "address", "addressAr", "lat", "lng", "zoneId"];

const PickupPointAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("pickup-point", `${API}/pickup-points`, id);
  const { options: zones } = useOptions(`${API}/zones`);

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
    />
  );
};

export default PickupPointAdd;
