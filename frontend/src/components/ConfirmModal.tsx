import "./ConfirmModal.css";

interface ConfirmModalProps {
    isOpen: boolean;
    title?: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export function ConfirmModal({ isOpen, title = "Onay", message, onConfirm, onCancel }: ConfirmModalProps) {
    // Eğer modal açık değilse hiçbir şey render etme (gösterme)
    if (!isOpen) return null;

    return (
        <div className="confirm-modal__overlay">
            <div className="confirm-modal__content">
                <h3 className="confirm-modal__title">{title}</h3>
                <p className="confirm-modal__message">{message}</p>
                <div className="confirm-modal__actions">
                    <button className="confirm-modal__button confirm-modal__button--cancel" onClick={onCancel}>
                        İptal
                    </button>
                    <button className="confirm-modal__button confirm-modal__button--confirm" onClick={onConfirm}>
                        Tamam
                    </button>
                </div>
            </div>
        </div>
    );
}