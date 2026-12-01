export const EAT_TIMEZONE = "Africa/Nairobi";

export const formatEATDateTime = (isoString, options = {}) => {
  if (!isoString) return "--";
  const date = isoString instanceof Date ? isoString : new Date(isoString);
  if (Number.isNaN(date.getTime())) return "--";

  const formatted = new Intl.DateTimeFormat("en-KE", {
    timeZone: EAT_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    ...options,
  }).format(date);

  return `${formatted} EAT`;
};

export const formatEATDate = (isoString) => {
  if (!isoString) return "--";
  const date = isoString instanceof Date ? isoString : new Date(isoString);
  if (Number.isNaN(date.getTime())) return "--";

  return new Intl.DateTimeFormat("en-KE", {
    timeZone: EAT_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

export const formatEATTime = (isoString) => {
  if (!isoString) return "--";
  const date = isoString instanceof Date ? isoString : new Date(isoString);
  if (Number.isNaN(date.getTime())) return "--";

  const formatted = new Intl.DateTimeFormat("en-KE", {
    timeZone: EAT_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  return `${formatted} EAT`;
};
