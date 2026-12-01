// Kidsero errors: { message, errors: [{ field, message }] }
export const errorMessage = (error, fallback = "error") => {
  const d = error?.response?.data;
  if (!error?.response) return "Cannot reach the server. Check your connection.";
  return d?.message || d?.error?.message || fallback;
};

export const errorDetails = (error) => {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list) || list.length === 0) return undefined;
  return list.map((e) => (e.field ? `${e.field}: ${e.message}` : e.message)).join("\n");
};
