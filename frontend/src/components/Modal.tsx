import type { ReactNode } from "react";
import "./Modal.css";

// Genel amaçlı, tekrar kullanılabilir bir modal kabuğu.
// İçeriğini (children) dışarıdan alır, sadece açma/kapama ve arka plan
// karartma davranışını yönetir.
export function Modal({
    title,
    onClose,
    children,
}: {
    title: string;
    onClose: () => void;
    children: ReactNode;
}) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">{title}</h3>
                    <button onClick={onClose} className="modal-close">×</button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
}
