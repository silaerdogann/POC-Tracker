// POC'un başlangıç-bitiş tarihi arasını, Pazartesi'den başlayan 7 günlük
// haftalara bölen yardımcı fonksiyonlar.

export function toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay(); // 0 = Pazar, 1 = Pazartesi ...
    const diffToMonday = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diffToMonday);
    d.setHours(0, 0, 0, 0);
    return d;
}

export function buildWeeks(startDate: string, endDate?: string): Date[][] {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    if (end < start) end.setTime(start.getTime());

    const cursor = startOfWeek(start);
    const weeks: Date[][] = [];

    while (cursor <= end) {
        const week: Date[] = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(cursor);
            d.setDate(cursor.getDate() + i);
            week.push(d);
        }
        weeks.push(week);
        cursor.setDate(cursor.getDate() + 7);
    }

    return weeks.length > 0 ? weeks : [Array.from({ length: 7 }, (_, i) => {
        const d = startOfWeek(start);
        d.setDate(d.getDate() + i);
        return d;
    })];
}

export const DAY_LABELS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

export function formatDayHeader(date: Date): string {
    return date.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
}

export function formatWeekRange(week: Date[]): string {
    const first = week[0];
    const last = week[6];
    return `${formatDayHeader(first)} - ${formatDayHeader(last)}`;
}
