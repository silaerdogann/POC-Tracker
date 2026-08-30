import { useState } from "react";
import type { PocNote } from "../types";

// Sağ taraftan açılan, POC'a ait tüm notları liste halinde gösteren panel.
// Not ekleme/silme işlemleri de burada yapılıyor.
export function NotesDrawer({
    notes,
    isAdmin,
    onClose,
    onAdd,
    onDelete,
}: {
    notes: PocNote[];
    isAdmin: boolean;
    onClose: () => void;
    onAdd: (content: string) => void;
    onDelete: (id: number) => void;
}) {
    const [content, setContent] = useState("");

    function handleAdd() {
        if (!content.trim()) return;
        onAdd(content);
        setContent("");
    }

    const sorted = [...notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return (
        <>
            <div className="drawer-overlay" onClick={onClose} />
            <div className="drawer-box">
                <div className="drawer-header">
                    <h3 className="drawer-title">Notlar ({notes.length})</h3>
                    <button onClick={onClose} className="modal-close">×</button>
                </div>

                <div className="drawer-body">
                    {isAdmin && (
                        <div className="poc-detail__add-row" style={{ marginBottom: 16 }}>
                            <input
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                                placeholder="Yeni not ekle..."
                                className="poc-detail__input"
                            />
                            <button onClick={handleAdd} className="poc-detail__add-button">
                                Ekle
                            </button>
                        </div>
                    )}

                    <ul className="notes-drawer__list">
                        {sorted.map((note) => (
                            <li key={note.id} className="notes-drawer__item">
                                <p className="notes-drawer__content">{note.content}</p>
                                <div className="notes-drawer__footer">
                                    <span className="notes-drawer__meta">
                                        {note.author} · {new Date(note.createdAt).toLocaleDateString("tr-TR")}
                                    </span>
                                    {isAdmin && (
                                        <button onClick={() => onDelete(note.id)} className="delete-button">
                                        </button>
                                    )}
                                </div>
                            </li>
                        ))}
                        {sorted.length === 0 && <p className="poc-detail__empty">Henüz not yok.</p>}
                    </ul>
                </div>
            </div>
        </>
    );
}
