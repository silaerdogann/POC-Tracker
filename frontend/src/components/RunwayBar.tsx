import { daysSince } from "../lib/status";
import type { PocStatus } from "../types";
import "./RunwayBar.css";

// Artık tarih göstermiyor, sadece "Başlayalı X gün oldu" yazıyor.
// İç hesaplama (ilerleme çubuğunun rengi) hâlâ start/end tarihine göre,
// ama ekrana hiçbir tarih basılmıyor.
export function RunwayBar({
  startDate,
  status,
}: {
  startDate: string;
  endDate: string; // artık ekranda kullanılmıyor ama diğer yerlerle uyum için parametre olarak duruyor
  status: PocStatus;
}) {
  const days = daysSince(startDate);

  const barColor =
    status === "AT_RISK"
      ? "runway-bar__fill--risk"
      : status === "COMPLETED_WON"
        ? "runway-bar__fill--won"
        : status === "COMPLETED_LOST" || status === "CANCELLED"
          ? "runway-bar__fill--lost"
          : "runway-bar__fill--brand";

  return (
    <div className="runway-bar">
      <div className="runway-bar__track">
        <div className={`runway-bar__fill ${barColor}`} style={{ width: "100%" }} />
      </div>
      <div className="runway-bar__labels">
        <span>{days <= 0 ? "Bugün başladı" : `Başlayalı ${days} gün oldu`}</span>
      </div>
    </div>
  );
}
