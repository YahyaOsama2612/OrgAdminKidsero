// Fixed select options shared by several pages
export const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inActive", label: "Inactive" },
];

export const RIDE_TYPES = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
];

export const TRIP_STATUS_TONES = {
  notStarted: "gray",
  inProgress: "blue",
  finished: "green",
  canceled: "red",
};

export const TRIP_STATUSES = Object.keys(TRIP_STATUS_TONES).map((v) => ({ value: v, label: v }));
