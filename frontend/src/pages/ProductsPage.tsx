import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api/productService";
import { useAuth } from "../auth/AuthContext";
import type { ManagedProduct } from "../types";
import "../components/DataTable.css";

export function ProductsPage() {
    const { user } = useAuth();
    const isAdmin = user?.role === "ADMIN";

    const [products, setProducts] = useState<ManagedProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [code, setCode] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function loadData() {
        setLoading(true);
        getProducts()
            .then(setProducts)
            .catch(() => setError("Ürünler yüklenirken bir hata oluştu."))
            .finally(() => setLoading(false));
    }

    useEffect(() => {
        loadData();
    }, []);

    function resetForm() {
        setEditingId(null);
        setCode("");
        setName("");
        setDescription("");
        setShowForm(false);
    }

    function startEdit(p: ManagedProduct) {
        setEditingId(p.id);
        setCode(p.code);
        setName(p.name);
        setDescription(p.description ?? "");
        setShowForm(true);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setFormError("");

        if (!code.trim() || !name.trim()) {
            setFormError("Ürün kodu ve adı zorunludur.");
            return;
        }

        setSubmitting(true);
        try {
            if (editingId) {
                await updateProduct(editingId, { code, name, description });
            } else {
                await createProduct({ code, name, description });
            }
            resetForm();
            loadData();
        } catch {
            setFormError("Kaydedilirken bir hata oluştu (kod zaten kullanılıyor olabilir).");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(id: number) {
        if (!confirm("Bu ürünü silmek istediğine emin misin?")) return;
        try {
            await deleteProduct(id);
            loadData();
        } catch {
            alert("Ürün silinemedi.");
        }
    }

    if (loading) return <p>Yükleniyor...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-header__title">Ürünler</h1>
                    <p className="page-header__subtitle">{products.length} ürün</p>
                </div>
                {isAdmin && (
                    <button className="primary-button" onClick={() => (showForm ? resetForm() : setShowForm(true))}>
                        {showForm ? "Vazgeç" : "+ Yeni Ürün"}
                    </button>
                )}
            </div>

            {isAdmin && showForm && (
                <form onSubmit={handleSubmit} className="inline-form">
                    <div className="inline-form__row">
                        <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Ürün kodu (örn. TDM) *" className="text-input" />
                        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ürün adı *" className="text-input" />
                    </div>
                    <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Açıklama" className="text-input" style={{ width: "100%" }} />
                    {formError && <p className="inline-form__error">{formError}</p>}
                    <button type="submit" className="primary-button" disabled={submitting}>
                        {submitting ? "Kaydediliyor..." : editingId ? "Güncelle" : "Kaydet"}
                    </button>
                </form>
            )}

            <div className="data-table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Kod</th>
                            <th>Ad</th>
                            <th>Açıklama</th>
                            {isAdmin && <th></th>}
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((p) => (
                            <tr key={p.id}>
                                <td className="data-table__mono">{p.code}</td>
                                <td className="data-table__name">{p.name}</td>
                                <td className="data-table__muted">{p.description || "—"}</td>
                                {isAdmin && (
                                    <td className="data-table__actions">
                                        <button onClick={() => startEdit(p)} className="edit-button">Düzenle</button>
                                        <button onClick={() => handleDelete(p.id)} className="delete-button">Sil</button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {products.length === 0 && (
                            <tr>
                                <td colSpan={isAdmin ? 4 : 3} className="data-table__empty">Henüz ürün eklenmemiş.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}