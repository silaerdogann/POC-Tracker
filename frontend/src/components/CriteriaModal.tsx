import { useState } from "react";
import { Modal } from "./Modal";
import type { SuccessCriterion } from "../types";

export function CriteriaModal({
    pocTitle,
    criteria,
    isAdmin,
    onClose,
    onAdd,
    onToggle,
    onDelete,
}: {
    pocTitle: string;
    criteria: SuccessCriterion[];
    isAdmin: boolean;
    onClose: () => void;
    onAdd: (description: string) => void;
    onToggle: (criterion: SuccessCriterion) => void;
    onDelete: (id: number) => void;
}) {
    const [description, setDescription] = useState("");

    const doneCount = criteria.filter((c) => c.done).length;
    const percent = criteria.length === 0 ? 0 : Math.round((doneCount / criteria.length) * 100);

    function handleAdd() {
        if (!description.trim()) return;
        onAdd(description);
        setDescription("");
    }

    return (
        <Modal title={`Başarı Kriterleri — ${pocTitle}`} onClose={onClose}>
            <div className="criteria-modal__summary">
                <div className="criteria-modal__percent">%{percent}</div>
                <div className="criteria-modal__summary-text">
                    <p className="criteria-modal__summary-title">Başarı Oranı</p>
                    <p className="criteria-modal__summary-count">{doneCount} / {criteria.length} kriter tamamlandı</p>
                </div>
            </div>

            <div className="criteria-modal__bar-track">
                <div className="criteria-modal__bar-fill" style={{ width: `${percent}%` }} />
            </div>

            {isAdmin && (
                <div className="poc-detail__add-row" style={{ marginTop: 16, marginBottom: 12 }}>
                    <input
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                        placeholder="Yeni kriter ekle..."
                        className="poc-detail__input"
                    />
                    <button onClick={handleAdd} className="poc-detail__add-button">Ekle</button>
                </div>
            )}

            <ul className="criteria-modal__list">
                {criteria.map((c) => (
                    <li key={c.id} className="criteria-modal__item">
                        <label className="criteria-modal__checkbox-row">
                            <input
                                type="checkbox"
                                checked={c.done}
                                onChange={() => isAdmin && onToggle(c)}
                                disabled={!isAdmin}
                            />
                            <span className={c.done ? "criteria-modal__text--done" : ""}>{c.description}</span>
                        </label>
                        {isAdmin && (
                            <button onClick={() => onDelete(c.id)} className="delete-button">Sil</button>
                        )}
                    </li>
                ))}
                {criteria.length === 0 && <p className="poc-detail__empty">Henüz kriter eklenmemiş.</p>}
            </ul>
        </Modal>
    );
}
