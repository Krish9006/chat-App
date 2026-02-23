import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, isToday, isYesterday, isThisYear } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMessageDate(date: Date | number) {
  const d = new Date(date);

  if (isToday(d)) {
    return format(d, "h:mm aa");
  }

  if (isThisYear(d)) {
    return format(d, "MMM d, h:mm aa");
  }

  return format(d, "MMM d, yyyy, h:mm aa");
}
