import { useState, useEffect } from "react";
import { Modal } from "./Modal";
import type { Meeting, MeetingStatus } from "../types";

const MEETING_STATUS_LABEL: Record<MeetingStatus, string> = {
    SCHEDULED: "Planlandı",
    COMPLETED: "Tamamlandı",
    CANCELLED: "İptal",
};

export function MeetingModal({
    meeting,
    isAdmin,
    onClose,
    onToggleStatus,
    onDelete,
    onSaveNotes,
}: {
    meeting: Meeting;
    isAdmin: boolean;
    onClose: () => void;
    onToggleStatus: (meeting: Meeting) => void;
    onDelete: (id: number) => void;
    onSaveNotes?: (id: number, notes: string) => Promise<void>;
}) {
    const [isEditingNotes, setIsEditingNotes] = useState(false);
    const [notesText, setNotesText] = useState(meeting.notes || "");

    useEffect(() => {
        setNotesText(meeting.notes || "");
    }, [meeting.notes]);

    const handleSaveNotes = async () => {
        if (onSaveNotes) {
            await onSaveNotes(meeting.id, notesText);
        }
        setIsEditingNotes(false);
    };

    return (
        <Modal title="Toplantı Detayı" onClose={onClose}>
            <div className="meeting-modal__row">
                <span className="meeting-modal__label">Tarih</span>
                <span className="meeting-modal__value">
                    {new Date(meeting.meetingDate).toLocaleDateString("tr-TR")}
                </span>
            </div>

            <div className="meeting-modal__section">
                <h4 className="meeting-modal__section-title">Müşteri İstekleri</h4>
                <p className="meeting-modal__text">
                    {meeting.requirements || "Bu toplantı için istek girilmemiş."}
                </p>
            </div>

            <div className="meeting-modal__section">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <h4 className="meeting-modal__section-title" style={{ margin: 0 }}>Toplantı Notları</h4>
                    {isAdmin && !isEditingNotes && (
                        <button onClick={() => setIsEditingNotes(true)} className="edit-notes-btn">
                            Düzenle
                        </button>
                    )}
                </div>

                {isEditingNotes ? (
                    <div>
                        <textarea
                            value={notesText}
                            onChange={(e) => setNotesText(e.target.value)}
                            className="meeting-modal__textarea"
                            rows={4}
                            placeholder="Notlarınızı buraya yazın..."
                        />
                        <div style={{ display: "flex", gap: 8, marginTop: 8, justifyContent: "flex-end" }}>
                            <button onClick={() => setIsEditingNotes(false)} className="cancel-notes-btn">Vazgeç</button>
                            <button onClick={handleSaveNotes} className="save-notes-btn">Kaydet</button>
                        </div>
                    </div>
                ) : (
                    <p className="meeting-modal__text">
                        {meeting.notes || "Bu toplantı için not girilmemiş."}
                    </p>
                )}
            </div>

            {isAdmin && (
                <button
                    onClick={() => {
                        onDelete(meeting.id);
                        onClose();
                    }}
                    className="meeting-modal__delete-btn"
                >
                    Toplantıyı Sil
                </button>
            )}
        </Modal>
    );
}