import { format, isValid } from "date-fns";

export function safeFormat(
  date: Date | number | string | undefined | null,
  formatString: string,
  fallback = "",
) {
  if (!date) {
    return fallback;
  }

  const dateObject =
    typeof date === "string" || typeof date === "number" ? new Date(date) : date;

  if (!isValid(dateObject)) {
    return fallback;
  }

  return format(dateObject, formatString);
}
