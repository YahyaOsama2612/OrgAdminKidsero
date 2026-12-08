import { useParams } from "react-router-dom";
import { Controller } from "react-hook-form";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import PermissionMatrix from "@/components/PermissionMatrix";
import { Label } from "@/components/ui/label";
import { useRecord } from "@/hooks/useRecord";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

// Roles (contract 1.11-1.13): name + [{ name, actions[] }]
const RoleAdd = () => {
  const t = useT();
  const { id } = useParams();
  const { record, isFetching } = useRecord("role", `${API}/role`, id);

  const fields = [
    { name: "name", label: "Role name (English)", required: true },
    { name: "nameAr", label: "Role name (Arabic)", required: true, dir: "rtl" },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="role"
      apiUrl={`${API}/role`}
      queryKey="roles"
      fields={fields}
      initialData={record ? { ...record, permissions: record.permissions || [] } : { permissions: [] }}
      transformPayload={(data) => ({
        name: data.name,
        nameAr: data.nameAr,
        permissions: data.permissions || [],
      })}
      onSuccessAction={() => window.history.back()}
    >
      {(form) => (
        <div className="space-y-2">
          <Label>{t("Permissions")}</Label>
          <Controller
            name="permissions"
            control={form.control}
            render={({ field }) => (
              <PermissionMatrix
                endpoint={`${API}/role/permissions`}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div>
      )}
    </AddPage>
  );
};

export default RoleAdd;
