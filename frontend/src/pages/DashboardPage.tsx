import { useEffect, useState } from "react";
import { getCustomers } from "../api/customerService";
import { getPocs } from "../api/pocService";
import { StatusBadge } from "../components/StatusBadge";
import { RunwayBar } from "../components/RunwayBar";
import { Link } from "react-router-dom";
import type { Customer, Poc } from "../types";
import "./DashboardPage.css";
import { getEffectiveStatus } from "../lib/status";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export function DashboardPage() {
  const [pocs, setPocs] = useState<Poc[]>([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCustomers(), getPocs()])
      .then(([customers, pocsData]: [Customer[], Poc[]]) => {
        setCustomerCount(customers.length);
        setPocs(pocsData);
      })
      .catch(() => setError("Veriler yüklenirken bir hata oluştu. Backend çalışıyor mu?"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Yükleniyor...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const active = pocs.filter((p) => {
    const s = getEffectiveStatus(p);
    return s === "IN_PROGRESS" || s === "AT_RISK";
  });
  const atRisk = pocs.filter((p) => getEffectiveStatus(p) === "AT_RISK");
  const won = pocs.filter((p) => p.status === "COMPLETED_WON");
  const lost = pocs.filter((p) => p.status === "COMPLETED_LOST");
  const planned = pocs.filter((p) => getEffectiveStatus(p) === "PLANNED");
  const cancelled = pocs.filter((p) => p.status === "CANCELLED");
  const winRate = won.length + lost.length === 0 ? 0 : Math.round((won.length / (won.length + lost.length)) * 100);

  const statusBreakdown = [
    { label: "Planlandı", count: planned.length, color: "var(--color-status-done)" },
    { label: "Devam ediyor", count: pocs.filter((p) => getEffectiveStatus(p) === "IN_PROGRESS").length, color: "var(--color-brand)" },
    { label: "Riskli", count: atRisk.length, color: "var(--color-status-risk)" },
    { label: "Kazanıldı", count: won.length, color: "var(--color-status-active)" },
    { label: "Kaybedildi", count: lost.length, color: "var(--color-status-lost)" },
    { label: "İptal", count: cancelled.length, color: "var(--color-ink-muted)" },
  ].filter((s) => s.count > 0);

  const total = pocs.length || 1;
  let cumulativePercent = 0;
  const gradientStops = statusBreakdown
    .map((s) => {
      const start = cumulativePercent;
      const percent = (s.count / total) * 100;
      cumulativePercent += percent;
      return `${s.color} ${start}% ${cumulativePercent}%`;
    })
    .join(", ");


  const productCounts = pocs.reduce((acc, poc) => {
    const productName = poc.product?.name || poc.productCode || "Bilinmeyen Ürün";

    if (!acc[productName]) {
      acc[productName] = 0;
    }
    acc[productName] += 1;
    return acc;
  }, {} as Record<string, number>);

  // Obje formatındaki sayıları Recharts grafiğinin anladığı dizi (array) formatına çeviriyoruz
  const productBreakdown = Object.entries(productCounts).map(([name, count]) => ({
    name,
    count,
  }));

  return (
    <div>
      <h1 className="dashboard__title">Dashboard</h1>
      <p className="dashboard__subtitle">Tüm POC süreçlerinin genel durumu</p>

      <div className="dashboard__stats">
        <StatCard label="Toplam POC" value={pocs.length} />
        <StatCard label="Aktif POC" value={active.length} accent="brand" />
        <StatCard label="Riskli POC" value={atRisk.length} accent="risk" />
        <StatCard label="Kazanma oranı" value={`%${winRate}`} accent="active" />
      </div>

      <p style={{ marginTop: 8, fontSize: 13, color: "var(--color-ink-muted)" }}>
        {customerCount} kayıtlı müşteri
      </p>

      <div className="dashboard__panel" style={{ marginTop: 24 }}>
        <h2 className="dashboard__panel-title">Duruma Göre Dağılım</h2>
        {pocs.length === 0 ? (
          <p className="dashboard__empty">Henüz gösterilecek POC yok.</p>
        ) : (
          <div className="status-chart">
            <div
              className="status-chart__donut"
              style={{ background: `conic-gradient(${gradientStops})` }}
            >
              <div className="status-chart__hole">
                <span className="status-chart__total">{pocs.length}</span>
                <span className="status-chart__total-label">Toplam POC</span>
              </div>
            </div>
            <div className="status-chart__legend">
              {statusBreakdown.map((s) => (
                <div key={s.label} className="status-chart__legend-row">
                  <span className="status-chart__dot" style={{ backgroundColor: s.color }} />
                  <span className="status-chart__legend-label">{s.label}</span>
                  <span className="status-chart__legend-count">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="dashboard__panel" style={{ marginTop: 24 }}>
        <h2 className="dashboard__panel-title">Ürüne Göre POC Sayısı</h2>
        <BarChart
          style={{ width: "100%", maxWidth: 700, aspectRatio: 1.618 }}
          responsive
          data={productBreakdown}
          margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
        >
          <CartesianGrid stroke="var(--color-border)" />
          <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--color-ink-muted)" }} />
          <YAxis width="auto" allowDecimals={false} tick={{ fontSize: 12, fill: "var(--color-ink-muted)" }} />
          <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)", fontSize: 13 }} />
          <Bar dataKey="count" fill="var(--color-brand)" radius={[10, 10, 0, 0]} />
        </BarChart>
      </div>

      <div className="dashboard__panel" style={{ marginTop: 24 }}>
        <h2 className="dashboard__panel-title">Aktif ve Riskli POC'lar</h2>
        <div>
          {active.length === 0 && <p className="dashboard__empty">Şu anda aktif POC bulunmuyor.</p>}
          {active.map((poc) => (
            <Link key={poc.id} to={`/pocs/${poc.id}`} className="poc-mini-card">
              <div className="poc-mini-card__head">
                <div>
                  <p className="poc-mini-card__title">{poc.title}</p>
                  <p className="poc-mini-card__customer">{poc.customer.name}</p>
                </div>
                <StatusBadge status={getEffectiveStatus(poc)} />
              </div>
              <RunwayBar startDate={poc.startDate} endDate={poc.endDate} status={getEffectiveStatus(poc)} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: "brand" | "risk" | "active";
}) {
  return (
    <div className="stat-card">
      <p className="stat-card__label">{label}</p>
      <p className={`stat-card__value ${accent ? `stat-card__value--${accent}` : ""}`}>{value}</p>
    </div>
  );
}