import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getPocs, createPoc, updatePoc, deletePoc } from "../api/pocService";
import { getCustomers } from "../api/customerService";
import { getCriteria, createCriterion, updateCriterion, deleteCriterion } from "../api/criteriaService";
import { getProducts } from "../api/productService";
import { StatusBadge } from "../components/StatusBadge";
import { CriteriaModal } from "../components/CriteriaModal";
import { ConfirmModal } from "../components/ConfirmModal"; // YENİ EKLENDİ
import { getEffectiveStatus } from "../lib/status";
import { useAuth } from "../auth/AuthContext";
import type { Customer, Poc, PocStatus, SuccessCriterion } from "../types";
import "../components/DataTable.css";

const PAGE_SIZE = 5;
const DEFAULT_DURATION_DAYS = 30;

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function PocListPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [searchParams] = useSearchParams();

  const [pocs, setPocs] = useState<Poc[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [allCriteria, setAllCriteria] = useState<SuccessCriterion[]>([]);
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState<PocStatus | "ALL">("ALL");
  const [productFilter, setProductFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [customerId, setCustomerId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<number | "">("");
  const [oldProductCode, setOldProductCode] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [owners, setOwners] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [criteriaPocId, setCriteriaPocId] = useState<number | null>(null);

  // YENİ: Ortak Onay Modal'ı state'i
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    message: "",
    onConfirm: () => { },
  });

  const closeConfirm = () => setConfirmConfig({ isOpen: false, message: "", onConfirm: () => { } });

  function loadData() {
    setLoading(true);
    Promise.all([getPocs(), getCustomers(), getCriteria(), getProducts()])
      .then(([pocsData, customersData, criteriaData, productsData]) => {
        setPocs(pocsData);
        setCustomers(customersData);
        setAllCriteria(criteriaData);
        setDbProducts(productsData);
      })
      .catch(() => setError("Veriler yüklenirken bir hata oluştu. Backend çalışıyor mu?"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const fromUrl = searchParams.get("product");
    if (fromUrl) {
      setProductFilter(fromUrl);
      setPage(1);
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    return pocs.filter(
      (p) =>
        (statusFilter === "ALL" || getEffectiveStatus(p) === statusFilter) &&
        (productFilter === "ALL" || String(p.product?.id) === productFilter || p.productCode === productFilter)
    );
  }, [pocs, statusFilter, productFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleStatusChange(value: PocStatus | "ALL") {
    setStatusFilter(value);
    setPage(1);
  }

  function handleProductChange(value: string) {
    setProductFilter(value);
    setPage(1);
  }

  function resetForm() {
    setEditingId(null);
    setCustomerId("");
    setSelectedProductId("");
    setOldProductCode(null);
    setTitle("");
    setStartDate("");
    setOwners("");
    setShowForm(false);
  }

  function startCreate() {
    resetForm();
    setShowForm(true);
  }

  function startEdit(poc: Poc) {
    setEditingId(poc.id);
    setCustomerId(String(poc.customer.id));

    if (poc.product) {
      setSelectedProductId(poc.product.id);
      setOldProductCode(null);
    } else {
      setSelectedProductId("");
      setOldProductCode(poc.productCode);
    }

    setTitle(poc.title);
    setStartDate(poc.startDate);
    setOwners(poc.owners.join(", "));
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!customerId || !title.trim() || !startDate) {
      setFormError("Müşteri, başlık ve başlangıç tarihi zorunludur.");
      return;
    }

    setSubmitting(true);
    try {
      const pocData = {
        customer: { id: Number(customerId) },
        product: selectedProductId ? { id: Number(selectedProductId) } : null,
        productCode: selectedProductId ? null : oldProductCode,
        title,
        startDate,
        owners: owners.split(",").map((o) => o.trim()).filter(Boolean),
      };

      if (editingId) {
        const existing = pocs.find((p) => p.id === editingId);
        await updatePoc(editingId, {
          ...pocData,
          endDate: existing?.endDate ?? addDays(startDate, DEFAULT_DURATION_DAYS),
          status: existing?.status ?? "PLANNED",
        });
      } else {
        await createPoc({
          ...pocData,
          endDate: addDays(startDate, DEFAULT_DURATION_DAYS),
          status: "PLANNED",
        });
      }

      resetForm();
      loadData();
    } catch {
      setFormError("Kaydedilirken bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  // YENİ: Tarayıcı alert'i yerine şık Modal'ı açan silme fonksiyonu
  function handleDelete(id: number) {
    setConfirmConfig({
      isOpen: true,
      message: "Bu POC'u silmek istediğinize emin misiniz? Bu işlem geri alınamaz.",
      onConfirm: async () => {
        try {
          await deletePoc(id);
          loadData();
        } catch {
          alert("POC silinemedi.");
        } finally {
          closeConfirm();
        }
      },
    });
  }

  async function handleAddCriterion(description: string) {
    if (!criteriaPocId) return;
    const created = await createCriterion({ poc: { id: criteriaPocId }, description });
    setAllCriteria((prev) => [...prev, created]);
  }

  async function handleToggleCriterion(criterion: SuccessCriterion) {
    const updated = await updateCriterion(criterion.id, {
      description: criterion.description,
      done: !criterion.done,
    });
    setAllCriteria((prev) => prev.map((c) => (c.id === criterion.id ? updated : c)));
  }

  async function handleDeleteCriterion(id: number) {
    await deleteCriterion(id);
    setAllCriteria((prev) => prev.filter((c) => c.id !== id));
  }

  if (loading) return <p>Yükleniyor...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const criteriaPoc = pocs.find((p) => p.id === criteriaPocId);
  const criteriaForModal = allCriteria.filter((c) => c.poc.id === criteriaPocId);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">POC'lar</h1>
          <p className="page-header__subtitle">{filtered.length} sonuç</p>
        </div>
        {isAdmin && (
          <button className="primary-button" onClick={() => (showForm ? resetForm() : startCreate())}>
            {showForm ? "Vazgeç" : "+ Yeni POC"}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form onSubmit={handleSubmit} className="inline-form">
          <div className="inline-form__row">
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="select-input">
              <option value="">Müşteri seç *</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              value={selectedProductId !== "" ? String(selectedProductId) : (oldProductCode ?? "")}
              onChange={(e) => {
                const val = e.target.value;
                if (!isNaN(Number(val)) && val !== "") {
                  setSelectedProductId(Number(val));
                  setOldProductCode(null);
                } else {
                  setSelectedProductId("");
                  setOldProductCode(val || null);
                }
              }}
              className="select-input"
            >
              <option value="">Ürün seç *</option>
              {oldProductCode && <option value={oldProductCode}>{oldProductCode} (Eski Kayıt)</option>}
              {dbProducts.map((p) => (
                <option key={p.id} value={String(p.id)}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="inline-form__row">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="POC başlığı *" className="text-input" />
            <input value={owners} onChange={(e) => setOwners(e.target.value)} placeholder="Sorumlular (virgülle ayır)" className="text-input" />
          </div>
          <div className="inline-form__row">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="text-input" />
          </div>
          <p className="inline-form__hint">
            Bitiş tarihi otomatik olarak başlangıçtan {DEFAULT_DURATION_DAYS} gün sonrası kabul edilir.
          </p>
          {formError && <p className="inline-form__error">{formError}</p>}
          <button type="submit" className="primary-button" disabled={submitting}>
            {submitting ? "Kaydediliyor..." : editingId ? "Güncelle" : "Kaydet"}
          </button>
        </form>
      )}

      <div className="filters-row" style={{ marginTop: showForm ? 16 : 0 }}>
        <select value={statusFilter} onChange={(e) => handleStatusChange(e.target.value as PocStatus | "ALL")} className="select-input">
          <option value="ALL">Tüm durumlar</option>
          <option value="PLANNED">Planlandı</option>
          <option value="IN_PROGRESS">Devam ediyor</option>
          <option value="AT_RISK">Riskli</option>
          <option value="COMPLETED_WON">Tamamlandı · Kazanıldı</option>
          <option value="COMPLETED_LOST">Tamamlandı · Kaybedildi</option>
          <option value="CANCELLED">İptal</option>
        </select>

        <select value={productFilter} onChange={(e) => handleProductChange(e.target.value)} className="select-input">
          <option value="ALL">Tüm ürünler</option>
          {dbProducts.map((p) => (
            <option key={p.id} value={String(p.id)}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>POC</th>
              <th>Müşteri</th>
              <th>Ürün</th>
              <th>Sorumlu</th>
              <th>Durum</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((poc) => {
              const pocCriteria = allCriteria.filter((c) => c.poc.id === poc.id);
              const donePercent = pocCriteria.length === 0 ? null : Math.round((pocCriteria.filter((c) => c.done).length / pocCriteria.length) * 100);
              return (
                <tr key={poc.id}>
                  <td>
                    <Link to={`/pocs/${poc.id}`} className="data-table__link">{poc.title}</Link>
                  </td>
                  <td className="data-table__muted">{poc.customer.name}</td>

                  <td className="data-table__muted">{poc.product ? poc.product.name : poc.productCode}</td>

                  <td className="data-table__muted">{poc.owners.join(", ")}</td>
                  <td>
                    <StatusBadge status={getEffectiveStatus(poc)} />
                  </td>
                  <td className="data-table__actions">
                    <button onClick={() => setCriteriaPocId(poc.id)} className="criteria-button">
                      Kriter{donePercent !== null ? ` (%${donePercent})` : ""}
                    </button>
                    {isAdmin && (
                      <>
                        <button onClick={() => startEdit(poc)} className="edit-button">Düzenle</button>
                        <button onClick={() => handleDelete(poc.id)} className="delete-button">Sil</button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {pageItems.length === 0 && (
              <tr>
                <td colSpan={6} className="data-table__empty">Filtreyle eşleşen POC bulunamadı.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span>Sayfa {page} / {totalPages}</span>
        <div className="pagination__buttons">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="pagination__button">Önceki</button>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="pagination__button">Sonraki</button>
        </div>
      </div>

      {criteriaPoc && (
        <CriteriaModal
          pocTitle={criteriaPoc.title}
          criteria={criteriaForModal}
          isAdmin={isAdmin}
          onClose={() => setCriteriaPocId(null)}
          onAdd={handleAddCriterion}
          onToggle={handleToggleCriterion}
          onDelete={handleDeleteCriterion}
        />
      )}

      {/* YENİ: Ortak Onay Modal'ı */}
      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="POC Silme İşlemi"
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={closeConfirm}
      />
    </div>
  );
}