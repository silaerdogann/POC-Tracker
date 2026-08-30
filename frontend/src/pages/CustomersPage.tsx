import { useEffect, useState } from "react";
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from "../api/customerService";
import { getPocs } from "../api/pocService";
import { useAuth } from "../auth/AuthContext";
import type { Customer, Poc } from "../types";
import "../components/DataTable.css";

export function CustomersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pocs, setPocs] = useState<Poc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [sector, setSector] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");

  function loadData() {
    setLoading(true);
    Promise.all([getCustomers(), getPocs()])
      .then(([customersData, pocsData]) => {
        setCustomers(customersData);
        setPocs(pocsData);
      })
      .catch(() => setError("Veriler yüklenirken bir hata oluştu. Backend çalışıyor mu?"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  function resetForm() {
    setName("");
    setSector("");
    setContactName("");
    setContactEmail("");
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(c: Customer) {
    setEditingId(c.id);
    setName(c.name);
    setSector(c.sector);
    setContactName(c.contactName);
    setContactEmail(c.contactEmail);
    setShowForm(true);
  }

  function startCreate() {
    resetForm();
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Müşteri adı zorunludur.");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateCustomer(editingId, { name, sector, contactName, contactEmail });
      } else {
        await createCustomer({ name, sector, contactName, contactEmail });
      }
      resetForm();
      loadData();
    } catch {
      setFormError("Kaydedilirken bir hata oluştu.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Bu müşteriyi silmek istediğine emin misin?")) return;
    try {
      await deleteCustomer(id);
      loadData();
    } catch {
      alert("Müşteri silinemedi. Bu müşteriye bağlı POC'lar olabilir.");
    }
  }

  if (loading) return <p>Yükleniyor...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Müşteriler</h1>
          <p className="page-header__subtitle">{customers.length} kayıtlı müşteri</p>
        </div>
        {isAdmin && (
          <button className="primary-button" onClick={() => (showForm ? resetForm() : startCreate())}>
            {showForm ? "Vazgeç" : "+ Yeni müşteri"}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form onSubmit={handleSubmit} className="inline-form">
          <div className="inline-form__row">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Müşteri adı *" className="text-input" />
            <input value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Sektör" className="text-input" />
          </div>
          <div className="inline-form__row">
            <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="İletişim kişisi" className="text-input" />
            <input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="İletişim e-postası" className="text-input" />
          </div>
          {formError && <p className="inline-form__error">{formError}</p>}
          <button type="submit" className="primary-button" disabled={submitting}>
            {submitting ? "Kaydediliyor..." : editingId ? "Güncelle" : "Kaydet"}
          </button>
        </form>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Müşteri ara..."
        className="text-input"
        style={{ marginTop: showForm ? 16 : 0 }}
      />

      <div className="data-table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Müşteri</th>
              <th>Sektör</th>
              <th>İletişim kişisi</th>
              <th>Aktif POC</th>
              {isAdmin && <th></th>}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const activePocCount = pocs.filter(
                (p) => p.customer.id === c.id && (p.status === "IN_PROGRESS" || p.status === "AT_RISK")
              ).length;
              return (
                <tr key={c.id}>
                  <td className="data-table__name">{c.name}</td>
                  <td className="data-table__muted">{c.sector}</td>
                  <td className="data-table__muted">{c.contactName}</td>
                  <td className="data-table__mono">{activePocCount}</td>
                  {isAdmin && (
                    <td className="data-table__actions">
                      <button onClick={() => startEdit(c)} className="edit-button">Düzenle</button>
                      <button onClick={() => handleDelete(c.id)} className="delete-button">Sil</button>
                    </td>
                  )}
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="data-table__empty">
                  Aramanla eşleşen müşteri bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}