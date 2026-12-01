import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { dropEmpty, onlyKeys, prepareImages } from "@/lib/payload";
import { API } from "@/config/api";

// Coordinators use the same image keys as drivers (contract)
const IMAGES = ["driverImage", "nationalIdImage"];
const KEYS = ["name", "phone", "nationalId", "password", ...IMAGES];

const CoordinatorAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("coordinator", `${API}/coordinators`, id);

  const fields = [
    { name: "name", label: "Full name", required: true },
    { name: "phone", label: "Phone (used for mobile login)", type: "tel", required: true },
    { name: "nationalId", label: "National ID", required: true },
    { name: "password", label: "Password (min 6)", type: "password", requiredOnCreate: true },
    { name: "driverImage", label: "Photo", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
    { name: "nationalIdImage", label: "National ID image", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="coordinator"
      apiUrl={`${API}/coordinators`}
      queryKey="coordinators"
      fields={fields}
      initialData={record ? { ...record, password: "" } : undefined}
      transformPayload={(data) =>
        prepareImages(dropEmpty(onlyKeys(data, KEYS), ["password"]), IMAGES)
      }
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default CoordinatorAdd;
