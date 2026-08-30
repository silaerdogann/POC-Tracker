import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getPocs } from "../api/pocService";
import { getTasks } from "../api/taskService";
import { getMeetings } from "../api/meetingService";
import { getNotes } from "../api/noteService";
import { toDateKey } from "../lib/weeks";
import type { Poc, PocTask, PocNote, Meeting } from "../types";
import "./CalendarPage.css";

const MONTH_NAMES = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];
const DAY_LABELS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function buildMonthGrid(year: number, month: number): (Date | null)[] {
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() + 6) % 7; // Pazartesi = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
}

export function CalendarPage() {
    const [pocs, setPocs] = useState<Poc[]>([]);
    const [tasks, setTasks] = useState<PocTask[]>([]);
    const [meetings, setMeetings] = useState<Meeting[]>([]);
    const [notes, setNotes] = useState<PocNote[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const today = new Date();
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth());

    // Açılışta bugünün tarihi seçili gelsin
    const [selectedDay, setSelectedDay] = useState<string | null>(toDateKey(today));

    useEffect(() => {
        Promise.all([getPocs(), getTasks(), getMeetings(), getNotes()])
            .then(([p, t, m, n]) => {
                setPocs(p);
                setTasks(t);
                setMeetings(m);
                setNotes(n);
            })
            .catch(() => setError("Takvim verileri yüklenirken bir hata oluştu."))
            .finally(() => setLoading(false));
    }, []);

    const grid = useMemo(() => buildMonthGrid(year, month), [year, month]);

    function pocTitle(pocId: number) {
        return pocs.find((p) => p.id === pocId)?.title ?? "—";
    }

    function itemsForDate(key: string) {
        return {
            tasks: tasks.filter((t) => t.dueDate === key),
            meetings: meetings.filter((m) => m.meetingDate === key),
            notes: notes.filter((n) => n.createdAt.slice(0, 10) === key),
        };
    }

    function goPrevMonth() {
        if (month === 0) { setYear((y) => y - 1); setMonth(11); } else { setMonth((m) => m - 1); }
    }
    function goNextMonth() {
        if (month === 11) { setYear((y) => y + 1); setMonth(0); } else { setMonth((m) => m + 1); }
    }

    if (loading) return <p>Yükleniyor...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    const todayKey = toDateKey(today);
    const selectedItems = selectedDay ? itemsForDate(selectedDay) : null;

    return (
        <div>
            <h1 className="page-header__title">Genel Takvim</h1>
            <p className="page-header__subtitle" style={{ marginBottom: 16 }}>
                Tüm POC'lardaki görev, toplantı ve notların tarihe göre görünümü
            </p>

            <div className="calendar-layout">

                {/* SOL TARAF: Takvim (%73) */}
                <div className="calendar-main">
                    <div className="calendar-nav">
                        <button onClick={goPrevMonth} className="pagination__button">←</button>
                        <span className="calendar-nav__label">{MONTH_NAMES[month]} {year}</span>
                        <button onClick={goNextMonth} className="pagination__button">→</button>
                    </div>

                    <div className="calendar-grid">
                        {DAY_LABELS.map((d) => (
                            <div key={d} className="calendar-grid__weekday">{d}</div>
                        ))}
                        {grid.map((date, i) => {
                            if (!date) return <div key={i} className="calendar-grid__cell calendar-grid__cell--empty" />;
                            const key = toDateKey(date);
                            const items = itemsForDate(key);
                            const total = items.tasks.length + items.meetings.length + items.notes.length;
                            const isToday = key === todayKey;
                            const isSelected = key === selectedDay;

                            return (
                                <button
                                    key={i}
                                    className={`calendar-grid__cell ${isToday ? "calendar-grid__cell--today" : ""} ${isSelected ? "calendar-grid__cell--selected" : ""}`}
                                    onClick={() => setSelectedDay(key)}
                                >
                                    <span className="calendar-grid__day-num">{date.getDate()}</span>
                                    {total > 0 && (
                                        <div className="calendar-grid__dots">
                                            {items.tasks.length > 0 && <span className="calendar-grid__dot calendar-grid__dot--task" />}
                                            {items.meetings.length > 0 && <span className="calendar-grid__dot calendar-grid__dot--meeting" />}
                                            {items.notes.length > 0 && <span className="calendar-grid__dot calendar-grid__dot--note" />}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* SAĞ TARAF: Seçilen Günün Detay Paneli (%27) */}
                <div className="calendar-sidebar">
                    <h3 className="calendar-sidebar__title">
                        {selectedDay ? new Date(selectedDay).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "Gün seçin"}
                    </h3>

                    {selectedItems && (
                        <div>
                            {selectedItems.tasks.length === 0 && selectedItems.meetings.length === 0 && selectedItems.notes.length === 0 && (
                                <p className="poc-detail__empty" style={{ margin: "20px 0", textAlign: "center" }}>Bu tarihte kayıt yok.</p>
                            )}

                            {selectedItems.tasks.map((t) => (
                                <div key={`t-${t.id}`} className="calendar-sidebar__item">
                                    <div className="calendar-sidebar__row">
                                        <span className="calendar-detail__badge calendar-detail__badge--task">Görev</span>
                                        <Link to={`/pocs/${t.poc.id}`} className="calendar-detail__link">{pocTitle(t.poc.id)}</Link>
                                    </div>
                                    <span className="calendar-sidebar__content">{t.title}</span>
                                </div>
                            ))}

                            {selectedItems.meetings.map((m) => (
                                <div key={`m-${m.id}`} className="calendar-sidebar__item">
                                    <div className="calendar-sidebar__row">
                                        <span className="calendar-detail__badge calendar-detail__badge--meeting">Toplantı</span>
                                        <Link to={`/pocs/${m.poc.id}`} className="calendar-detail__link">{pocTitle(m.poc.id)}</Link>
                                    </div>
                                    <span className="calendar-sidebar__content">{m.requirements || m.notes || "Detay yok"}</span>
                                </div>
                            ))}

                            {selectedItems.notes.map((n) => (
                                <div key={`n-${n.id}`} className="calendar-sidebar__item">
                                    <div className="calendar-sidebar__row">
                                        <span className="calendar-detail__badge calendar-detail__badge--note">Not</span>
                                        <Link to={`/pocs/${n.poc.id}`} className="calendar-detail__link">{pocTitle(n.poc.id)}</Link>
                                    </div>
                                    <span className="calendar-sidebar__content">{n.content}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}