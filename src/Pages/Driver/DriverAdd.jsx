import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { dropEmpty, onlyKeys, prepareImages } from "@/lib/payload";
import { API } from "@/config/api";

const IMAGES = ["licenseImage", "driverImage", "nationalIdImage"];
const KEYS = ["name", "phone", "nationalId", "password", "licenseExpiryDate", ...IMAGES];

const DriverAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("driver", `${API}/drivers`, id);

  const fields = [
    { name: "name", label: "Full name", required: true },
    { name: "phone", label: "Phone (used for mobile login)", type: "tel", required: true },
    { name: "nationalId", label: "National ID", required: true },
    { name: "password", label: "Password (min 6)", type: "password", requiredOnCreate: true },
    { name: "licenseExpiryDate", label: "License expiry date", type: "date", required: true },
    { name: "licenseImage", label: "License image", type: "file", requiredOnCreate: true, accept: "image/jpeg,image/png", maxSizeMB: 5 },
    { name: "driverImage", label: "Photo", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
    { name: "nationalIdImage", label: "National ID image", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="driver"
      apiUrl={`${API}/drivers`}
      queryKey="drivers"
      fields={fields}
      initialData={record ? { ...record, password: "" } : undefined}
      transformPayload={(data) =>
        prepareImages(dropEmpty(onlyKeys(data, KEYS), ["password"]), IMAGES)
      }
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default DriverAdd;
