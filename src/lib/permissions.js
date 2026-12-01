/**
 * Checks if the logged-in user may perform `action` on a module.
 * Kidsero shape: user.permissions = [{ name, actions: ["view", "create", ...] }]
 * Contract 0.8: an empty (or missing) permissions array means full access.
 * @param {Object} user - The user object from useAuthStore.
 * @param {string} requiredModule - Permission name from GET /role/permissions.
 * @param {string} action - view | create | update | delete
 * @returns {boolean}
 */
export const hasModulePermission = (user, requiredModule, action = "view") => {
  if (!user) return false;

  // If no required module is specified, it's public
  if (!requiredModule) return true;

  const permissions = user.permissions || [];
  if (permissions.length === 0) return true;

  const permission = permissions.find(
    (p) => p.name?.toLowerCase() === requiredModule.toLowerCase(),
  );
  if (!permission) return false;

  return (permission.actions || []).some(
    (a) => (typeof a === "string" ? a : a?.action)?.toLowerCase() === action,
  );
};
