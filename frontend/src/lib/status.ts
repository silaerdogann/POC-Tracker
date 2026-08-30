import type { PocStatus } from "../types";

export const POC_STATUS_CONFIG: Record<PocStatus, { label: string }> = {
  PLANNED: { label: "Planlandı" },
  IN_PROGRESS: { label: "Devam ediyor" },
  AT_RISK: { label: "Riskli" },
  COMPLETED_WON: { label: "Tamamlandı · Kazanıldı" },
  COMPLETED_LOST: { label: "Tamamlandı · Kaybedildi" },
  CANCELLED: { label: "İptal" },
};

export const TERMINAL_STATUSES: PocStatus[] = ["COMPLETED_WON", "COMPLETED_LOST", "CANCELLED"];

export function pocProgress(startDate: string, endDate: string) {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();
  const total = end - start;
  const elapsed = now - start;
  const ratio = total <= 0 ? 1 : Math.min(1, Math.max(0, elapsed / total));
  const daysLeft = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return { ratio, daysLeft };
}

// Yeni: "Başlayalı X gün oldu" metni için
export function daysSince(startDate: string): number {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function getEffectiveStatus(poc: {
  status: PocStatus;
  startDate: string;
  endDate: string;
}): PocStatus {
  if (TERMINAL_STATUSES.includes(poc.status)) {
    return poc.status;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(poc.startDate);
  const end = new Date(poc.endDate);

  if (today < start) {
    return "PLANNED";
  }

  const daysLeft = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (daysLeft <= 5) {
    return "AT_RISK";
  }

  return "IN_PROGRESS";
}
