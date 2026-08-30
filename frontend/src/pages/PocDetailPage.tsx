import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPocById, updatePoc } from "../api/pocService";
import { getTasks, createTask, deleteTask, updateTask } from "../api/taskService";
import { getNotes, createNote, deleteNote } from "../api/noteService";
import { getMeetings, createMeeting, updateMeeting, deleteMeeting } from "../api/meetingService";
import { StatusBadge } from "../components/StatusBadge";
import { RunwayBar } from "../components/RunwayBar";
import { MeetingModal } from "../components/MeetingModal";
import { NotesDrawer } from "../components/NotesDrawer";
import { ConfirmModal } from "../components/ConfirmModal";
import { getEffectiveStatus, TERMINAL_STATUSES } from "../lib/status";
import { buildWeeks, toDateKey, DAY_LABELS, formatDayHeader, formatWeekRange } from "../lib/weeks";
import { useAuth } from "../auth/AuthContext";
import type { Poc, PocTask, PocNote, PocStatus, Meeting, MeetingStatus } from "../types";
import "./PocDetailPage.css";

type ItemType = "TASK" | "MEETING";

export function PocDetailPage() {
  const { id } = useParams();
  const pocId = Number(id);
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [poc, setPoc] = useState<Poc | null>(null);
  const [tasks, setTasks] = useState<PocTask[]>([]);
  const [notes, setNotes] = useState<PocNote[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [weekIndex, setWeekIndex] = useState(0);
  const [weekInitialized, setWeekInitialized] = useState(false);

  const [itemType, setItemType] = useState<ItemType>("TASK");
  const [itemDate, setItemDate] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [meetingRequirements, setMeetingRequirements] = useState("");
  const [meetingNotesText, setMeetingNotesText] = useState("");

  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);
  const [notesDrawerOpen, setNotesDrawerOpen] = useState(false);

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

  useEffect(() => {
    Promise.all([getPocById(pocId), getTasks(), getNotes(), getMeetings()])
      .then(([pocData, allTasks, allNotes, allMeetings]) => {
        setPoc(pocData);
        setTasks(allTasks.filter((t) => t.poc.id === pocId));
        setNotes(allNotes.filter((n) => n.poc.id === pocId));
        setMeetings(allMeetings.filter((m) => m.poc.id === pocId));
      })
      .catch(() => setError("POC yüklenirken bir hata oluştu."))
      .finally(() => setLoading(false));
  }, [pocId]);

  useEffect(() => {
    if (poc && !weekInitialized) {
      const weeks = buildWeeks(poc.startDate, poc.endDate);
      const todayKey = toDateKey(new Date());
      const idx = weeks.findIndex((week) => week.some((d) => toDateKey(d) === todayKey));
      setWeekIndex(idx >= 0 ? idx : 0);
      setWeekInitialized(true);
    }
  }, [poc, weekInitialized]);

  if (loading) return <p>Yükleniyor...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!poc) return <p className="poc-detail__empty">POC bulunamadı.</p>;

  const displayProductName = poc.product ? poc.product.name : poc.productCode;
  const effectiveStatus = getEffectiveStatus(poc);
  const isClosed = TERMINAL_STATUSES.includes(poc.status);

  const weeks = buildWeeks(poc.startDate, poc.endDate);
  const currentWeek = weeks[weekIndex] ?? weeks[0];

  function requestStatusChange(status: PocStatus) {
    const message =
      status === "COMPLETED_WON" ? "Bu POC'u 'Kazanıldı' olarak sonuçlandırmak istediğinize emin misiniz?" :
        status === "COMPLETED_LOST" ? "Bu POC'u 'Kaybedildi' olarak sonuçlandırmak istediğinize emin misiniz?" :
          "Bu POC'u iptal etmek istediğinize emin misiniz?";

    setConfirmConfig({
      isOpen: true,
      message,
      onConfirm: async () => {
        if (!poc) return;
        const updated = await updatePoc(poc.id, {
          customer: { id: poc.customer.id },
          productCode: poc.productCode,
          title: poc.title,
          startDate: poc.startDate,
          endDate: poc.endDate,
          status,
          owners: poc.owners,
        });
        setPoc(updated);
        closeConfirm();
      },
    });
  }

  async function toggleTaskStatus(task: PocTask) {
    const nextStatus =
      task.status === "DONE" ? "TODO" : task.status === "TODO" ? "IN_PROGRESS" : "DONE";
    const updated = await updateTask(task.id, {
      poc: { id: task.poc.id },
      title: task.title,
      assignee: task.assignee,
      dueDate: task.dueDate,
      status: nextStatus,
    });
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
  }

  function handleDeleteTask(taskId: number) {
    setConfirmConfig({
      isOpen: true,
      message: "Bu görevi silmek istediğinize emin misiniz?",
      onConfirm: async () => {
        await deleteTask(taskId);
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        closeConfirm();
      },
    });
  }

  async function toggleMeetingStatus(meeting: Meeting) {
    const nextStatus: MeetingStatus = meeting.status === "COMPLETED" ? "SCHEDULED" : "COMPLETED";
    try {
      const updated = await updateMeeting(meeting.id, {
        ...meeting,
        poc: { id: meeting.poc?.id || pocId }, // Garantili POC ID'si
        status: nextStatus,
      });
      setMeetings((prev) => prev.map((m) => (m.id === meeting.id ? updated : m)));
      setSelectedMeeting((prev) => (prev && prev.id === meeting.id ? updated : prev));
    } catch {
      alert("Toplantı durumu güncellenemedi.");
    }
  }

  async function handleDeleteMeeting(meetingId: number) {
    await deleteMeeting(meetingId);
    setMeetings((prev) => prev.filter((m) => m.id !== meetingId));
    setSelectedMeeting(null);
  }

  async function handleSaveMeetingNotes(meetingId: number, newNotes: string) {
    const meeting = meetings.find(m => m.id === meetingId);
    if (!meeting) return;

    try {
      // 1. Önce lokal olarak meeting nesnesini güncelleyelim ki arayüz anında tepki versin
      const tempUpdated = { ...meeting, notes: newNotes };
      setMeetings((prev) => prev.map((m) => (m.id === meetingId ? tempUpdated : m)));
      setSelectedMeeting(tempUpdated);

      // 2. Ardından arka planda veritabanına kaydedelim
      const savedMeeting = await updateMeeting(meetingId, {
        ...meeting,
        poc: { id: meeting.poc?.id || pocId },
        notes: newNotes,
      });

      // 3. Veritabanından gelen resmi sonuçla state'i kesinleştirelim
      setMeetings((prev) => prev.map((m) => (m.id === meetingId ? savedMeeting : m)));
      setSelectedMeeting(savedMeeting);
    } catch (err) {
      console.error("Notlar kaydedilemedi:", err);
    }
  }

  async function handleDeleteNote(noteId: number) {
    await deleteNote(noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  }

  async function handleAddNote(content: string) {
    if (!content || !content.trim()) return;

    try {
      const created = await createNote({
        poc: { id: pocId }, // Garantili ID
        content: content.trim(),
        author: user?.name ?? "Zeynep", // Kullanıcı adı yoksa varsayılan
      });

      // Yeni notu listeye en başa ekleyelim
      setNotes((prev) => [created, ...prev]);
    } catch (err) {
      console.error("Not eklenirken hata oluştu:", err);
      alert("Not eklenemedi.");
    }
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();

    if (itemType === "TASK") {
      if (!taskTitle.trim() || !itemDate) return;
      const created = await createTask({
        poc: { id: poc!.id },
        title: taskTitle,
        assignee: poc!.owners[0] ?? "-",
        dueDate: itemDate,
        status: "TODO",
      });
      setTasks((prev) => [...prev, created]);
      setTaskTitle("");
      setItemDate("");
    } else {
      if (!itemDate) return;
      const created = await createMeeting({
        poc: { id: poc!.id },
        meetingDate: itemDate,
        notes: meetingNotesText,
        requirements: meetingRequirements,
        status: "SCHEDULED",
      });
      setMeetings((prev) => [...prev, created]);
      setMeetingRequirements("");
      setMeetingNotesText("");
      setItemDate("");
    }
  }

  function itemsForDay(date: Date) {
    const key = toDateKey(date);
    return {
      tasks: tasks.filter((t) => t.dueDate === key),
      meetings: meetings.filter((m) => m.meetingDate === key),
    };
  }

  return (
    <div>
      <Link to="/pocs" className="poc-detail__back">
        ← Tüm POC'lar
      </Link>

      <div className="poc-detail__header">
        <div>
          <h1 className="poc-detail__title">{poc.title}</h1>
          <p className="poc-detail__meta">
            {poc.customer.name} · {displayProductName} · Sorumlu: {poc.owners.join(", ")}
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button onClick={() => setNotesDrawerOpen(true)} className="poc-detail__notes-button">
            Notlar ({notes.length})
          </button>
          <StatusBadge status={effectiveStatus} />
        </div>
      </div>

      <div className="poc-detail__runway">
        <RunwayBar startDate={poc.startDate} endDate={poc.endDate} status={effectiveStatus} />
      </div>

      {isAdmin && !isClosed && (
        <div className="poc-actions">
          <span className="poc-actions__label">POC'u sonuçlandır:</span>
          <button onClick={() => requestStatusChange("COMPLETED_WON")} className="poc-actions__button poc-actions__button--won">
            Kazanıldı olarak işaretle
          </button>
          <button onClick={() => requestStatusChange("COMPLETED_LOST")} className="poc-actions__button poc-actions__button--lost">
            Kaybedildi olarak işaretle
          </button>
          <button onClick={() => requestStatusChange("CANCELLED")} className="poc-actions__button poc-actions__button--cancel">
            İptal et
          </button>
        </div>
      )}

      {isAdmin && (
        <form onSubmit={handleAddItem} className="week-add-form">
          <div className="week-add-form__row">
            <select value={itemType} onChange={(e) => setItemType(e.target.value as ItemType)} className="select-input">
              <option value="TASK">Görev</option>
              <option value="MEETING">Toplantı</option>
            </select>
            <input
              type="date"
              value={itemDate}
              onChange={(e) => setItemDate(e.target.value)}
              className="text-input"
            />
          </div>

          {itemType === "TASK" && (
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Görev başlığı..."
              className="text-input"
            />
          )}

          {itemType === "MEETING" && (
            <>
              <textarea
                value={meetingRequirements}
                onChange={(e) => setMeetingRequirements(e.target.value)}
                placeholder="Müşteri istekleri..."
                className="poc-detail__textarea"
              />
              <textarea
                value={meetingNotesText}
                onChange={(e) => setMeetingNotesText(e.target.value)}
                placeholder="Toplantı notları..."
                className="poc-detail__textarea"
              />
            </>
          )}

          <button type="submit" className="poc-detail__add-button">
            Ekle
          </button>
        </form>
      )}

      <div className="week-nav">
        <button
          onClick={() => setWeekIndex((i) => Math.max(0, i - 1))}
          disabled={weekIndex === 0}
          className="pagination__button"
        >
          ← Önceki Hafta
        </button>
        <span className="week-nav__label">
          {weekIndex + 1}. Hafta · {formatWeekRange(currentWeek)}
        </span>
        <button
          onClick={() => setWeekIndex((i) => Math.min(weeks.length - 1, i + 1))}
          disabled={weekIndex === weeks.length - 1}
          className="pagination__button"
        >
          Sonraki Hafta →
        </button>
      </div>

      <div className="week-grid">
        {currentWeek.map((date, i) => {
          const dayItems = itemsForDay(date);
          const hasAny = dayItems.tasks.length + dayItems.meetings.length > 0;
          return (
            <div key={i} className="week-grid__day">
              <div className="week-grid__day-header">
                <span className="week-grid__day-name">{DAY_LABELS[i]}</span>
                <span className="week-grid__day-date">{formatDayHeader(date)}</span>
              </div>

              <div className="week-grid__cards">
                {dayItems.tasks.map((task) => (
                  <div key={`t-${task.id}`} className="week-card week-card--task">
                    <button
                      onClick={() => isAdmin && toggleTaskStatus(task)}
                      className="week-card__button"
                      disabled={!isAdmin}
                    >
                      <span className={task.status === "DONE" ? "week-card__title--done" : ""}>{task.title}</span>
                      <span className="week-card__meta">
                        {task.status === "DONE" ? "Tamamlandı" : task.status === "IN_PROGRESS" ? "Devam ediyor" : "Yapılacak"}
                      </span>
                    </button>
                    {isAdmin && (
                      <button onClick={() => handleDeleteTask(task.id)} className="week-card__delete">×</button>
                    )}
                  </div>
                ))}

                {dayItems.meetings.map((meeting) => (
                  <button
                    key={`m-${meeting.id}`}
                    className="week-card week-card--meeting week-card--clickable"
                    onClick={() => setSelectedMeeting(meeting)}
                  >
                    <span className="week-card__title">Toplantı</span>
                    <span className="week-card__meta">Detay için tıkla</span>
                  </button>
                ))}

                {!hasAny && <p className="week-grid__empty">Kayıt yok</p>}
              </div>
            </div>
          );
        })}
      </div>

      {selectedMeeting && (
        <MeetingModal
          meeting={selectedMeeting}
          isAdmin={isAdmin}
          onClose={() => setSelectedMeeting(null)}
          onToggleStatus={toggleMeetingStatus}
          onDelete={handleDeleteMeeting}
          onSaveNotes={handleSaveMeetingNotes}
        />
      )}

      {notesDrawerOpen && (
        <NotesDrawer
          notes={notes}
          isAdmin={isAdmin}
          onClose={() => setNotesDrawerOpen(false)}
          onAdd={handleAddNote}
          onDelete={handleDeleteNote}
        />
      )}

      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title="İşlem Onayı"
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={closeConfirm}
      />
    </div>
  );
}