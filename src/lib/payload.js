// Helpers for AddPage `transformPayload`.

// Keep only the keys the API expects (the form also holds read-only fields
// that came from the detail GET, like id, createdAt, cityName...).
export const onlyKeys = (data, keys) =>
  Object.fromEntries(keys.filter((k) => k in data).map((k) => [k, data[k]]));

// Contract 0.6: images are sent as { fileName, mimeType, base64 } (no data: prefix).
// AddPage gives a data URL for a newly chosen file and the existing image URL
// otherwise; only new files are sent.
export const dataUrlToUpload = (dataUrl, name = "image") => {
  const m = /^data:([^;]+);base64,(.*)$/.exec(dataUrl || "");
  if (!m) return null;
  const ext = m[1].split("/")[1] === "jpeg" ? "jpg" : m[1].split("/")[1];
  return { fileName: `${name}.${ext}`, mimeType: m[1], base64: m[2] };
};

export const prepareImages = (payload, keys) => {
  const out = { ...payload };
  keys.forEach((k) => {
    const upload = typeof out[k] === "string" ? dataUrlToUpload(out[k], k) : null;
    if (upload) out[k] = upload;
    else delete out[k];
  });
  return out;
};

// Empty password on edit = keep the current one
export const dropEmpty = (payload, keys) => {
  const out = { ...payload };
  keys.forEach((k) => {
    if (out[k] === "" || out[k] == null) delete out[k];
  });
  return out;
};

// '' / NaN -> null (nullable dates and numbers)
export const nullIfEmpty = (payload, keys = []) => {
  const out = { ...payload };
  keys.forEach((k) => {
    if (out[k] === "" || out[k] === undefined || Number.isNaN(out[k])) out[k] = null;
  });
  return out;
};

// Drop optional empty values (e.g. an empty Arabic name)
export const dropBlank = (payload) =>
  Object.fromEntries(
    Object.entries(payload).filter(([, v]) => v !== "" && v !== undefined && !Number.isNaN(v)),
  );

// Detail rows -> form values: selects need string ids, dates need yyyy-mm-dd
export const toFormValues = (row, { ids = [] } = {}) => {
  if (!row) return null;
  const out = { ...row };
  ids.forEach((k) => {
    out[k] = row[k] != null ? String(row[k]) : "";
  });
  return out;
};
