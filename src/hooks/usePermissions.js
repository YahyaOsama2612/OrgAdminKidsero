import useAuthStore from "@/store/useAuthStore";
import { hasModulePermission } from "@/lib/permissions";

// const perms = usePermissions("countries"); perms.add / perms.edit / perms.del
export const usePermissions = (module) => {
  const user = useAuthStore((s) => s.user);
  return {
    view: hasModulePermission(user, module, "view"),
    add: hasModulePermission(user, module, "create"),
    edit: hasModulePermission(user, module, "update"),
    del: hasModulePermission(user, module, "delete"),
  };
};
