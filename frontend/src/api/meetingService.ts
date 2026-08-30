import { apiClient } from "./client";
import type { Meeting } from "../types";

export async function getMeetings(): Promise<Meeting[]> {
    const response = await apiClient.get<Meeting[]>("/meetings");
    return response.data;
}

export async function createMeeting(data: {
    poc: { id: number };
    meetingDate: string;
    notes: string;
    requirements: string;
    status: string;
}): Promise<Meeting> {
    const response = await apiClient.post<Meeting>("/meetings", data);
    return response.data;
}

export async function updateMeeting(id: number, meetingData: any): Promise<Meeting> {
    const response = await fetch(`http://localhost:8080/api/meetings/${id}`, {
        method: "PUT", // veya PATCH, backend'e göre değişebilir
        headers: {
            "Content-Type": "application/json",
            // Eğer projenizde token/auth header'ı varsa burada ekli olmalıdır
        },
        body: JSON.stringify(meetingData),
    });

    if (!response.ok) {
        throw new Error("Toplantı güncellenemedi");
    }
    return response.json();
}

export async function deleteMeeting(id: number): Promise<void> {
    await apiClient.delete(`/meetings/${id}`);
}