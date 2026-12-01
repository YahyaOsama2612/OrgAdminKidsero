import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import { onlyKeys, prepareImages, toFormValues } from "@/lib/payload";
import { API } from "@/config/api";

const IMAGES = ["licenseImage", "busImage"];
const KEYS = ["busNum", "plateNum", "maxSeats", "vehicleTypeId", "licenseExpiryDate", ...IMAGES];

const VehicleAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("vehicle", `${API}/vehicles`, id);
  const { options: types } = useOptions(`${API}/vehicles/types`);

  const fields = [
    { name: "busNum", label: "Bus number", required: true },
    { name: "plateNum", label: "Plate number", required: true },
    { name: "maxSeats", label: "Max seats", type: "number", required: true },
    { name: "vehicleTypeId", label: "Vehicle type", type: "select", required: true, options: types },
    { name: "licenseExpiryDate", label: "License expiry date", type: "date", required: true },
    { name: "licenseImage", label: "License image", type: "file", requiredOnCreate: true, accept: "image/jpeg,image/png", maxSizeMB: 5 },
    { name: "busImage", label: "Bus photo", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="vehicle"
      apiUrl={`${API}/vehicles`}
      queryKey="vehicles"
      fields={fields}
      initialData={toFormValues(record, { ids: ["vehicleTypeId"] })}
      transformPayload={(data) => prepareImages(onlyKeys(data, KEYS), IMAGES)}
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default VehicleAdd;
