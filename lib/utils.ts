import { clsx, type ClassValue } from "clsx";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) {
    return "-";
  }

  return format(new Date(value), "yyyy.MM.dd HH:mm", { locale: ko });
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) {
    return "-";
  }

  return format(new Date(value), "yyyy.MM.dd", { locale: ko });
}

export function toKoreanRole(role: "ADMIN" | "USER") {
  return role === "ADMIN" ? "관리자" : "사용자";
}

export function toKoreanStatus(status: "AVAILABLE" | "RESERVED" | "USED") {
  if (status === "AVAILABLE") {
    return "미사용";
  }

  if (status === "RESERVED") {
    return "예약";
  }

  return "사용 중";
}

export function statusTone(status: "AVAILABLE" | "RESERVED" | "USED") {
  if (status === "AVAILABLE") {
    return "bg-emerald-100 text-emerald-700 border-emerald-200";
  }

  if (status === "RESERVED") {
    return "bg-amber-100 text-amber-800 border-amber-200";
  }

  return "bg-rose-100 text-rose-700 border-rose-200";
}

export function buildCsv(rows: Array<Array<string | number | null | undefined>>) {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const stringValue = value == null ? "" : String(value);
          return `"${stringValue.replace(/"/g, '""')}"`;
        })
        .join(",")
    )
    .join("\n");
}
