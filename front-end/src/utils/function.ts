import { format, parseISO, isValid } from "date-fns";

export function formatFullDate(isoString?: string | null): string {
  if (!isoString) return "";

  const parsedDate = parseISO(isoString);

  if (!isValid(parsedDate)) {
    return "";
  }

  return format(parsedDate, "EEEE, d MMMM yyyy");
}
