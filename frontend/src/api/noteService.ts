import { apiClient } from "./client";
import type { PocNote } from "../types";

export async function getNotes(): Promise<PocNote[]> {
    const response = await apiClient.get<PocNote[]>("/notes");
    return response.data;
}

export async function createNote(data: {
    poc: { id: number };
    author: string;
    content: string;
}): Promise<PocNote> {
    const response = await apiClient.post<PocNote>("/notes", data);
    return response.data;
}

export async function deleteNote(id: number): Promise<void> {
    await apiClient.delete(`/notes/${id}`);
}