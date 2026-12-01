import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import { dropEmpty, onlyKeys, toFormValues } from "@/lib/payload";
import { API } from "@/config/api";

const AdminAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("admin", `${API}/admin`, id);
  const { options: roles } = useOptions(`${API}/role`);

  const adminFields = [
    { name: "name", label: "Name", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "password", label: "Password (min 6)", type: "password", requiredOnCreate: true },
    { name: "roleId", label: "Role", type: "select", required: true, options: roles },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="admin"
      apiUrl={`${API}/admin`}
      queryKey="admins"
      fields={adminFields}
      initialData={toFormValues(record ? { ...record, password: "" } : null, { ids: ["roleId"] })}
      transformPayload={(data) =>
        dropEmpty(onlyKeys(data, ["name", "email", "password", "roleId"]), ["password"])
      }
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default AdminAdd;
