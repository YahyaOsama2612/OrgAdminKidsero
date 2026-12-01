// Kidsero responses are { message, data }.
// Lists come back as data = { items, pagination } or as a plain array
// (e.g. /vehicles/types, invoices).
export const unwrap = (body) => body?.data;

export const unwrapList = (body) => {
  const d = body?.data;
  if (Array.isArray(d)) return { items: d, pagination: null };
  return { items: d?.items || [], pagination: d?.pagination || null };
};
