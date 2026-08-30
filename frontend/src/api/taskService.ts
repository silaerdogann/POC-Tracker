import { apiClient } from "./client";
import type { PocTask } from "../types";

export async function getTasks(): Promise<PocTask[]> {
    const response = await apiClient.get<PocTask[]>("/tasks");
    return response.data;
}

export async function createTask(data: {
    poc: { id: number };
    title: string;
    assignee: string;
    dueDate: string | null;
    status: string;
}): Promise<PocTask> {
    const response = await apiClient.post<PocTask>("/tasks", data);
    return response.data;
}

export async function updateTask(id: number, data: {
    poc: { id: number };
    title: string;
    assignee: string;
    dueDate: string | null;
    status: string;
}): Promise<PocTask> {
    const response = await apiClient.put<PocTask>(`/tasks/${id}`, data);
    return response.data;
}

export async function deleteTask(id: number): Promise<void> {
    await apiClient.delete(`/tasks/${id}`);
}