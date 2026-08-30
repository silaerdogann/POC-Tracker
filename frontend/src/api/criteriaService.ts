import { apiClient } from "./client";
import type { SuccessCriterion } from "../types";

export async function getCriteria(): Promise<SuccessCriterion[]> {
    const response = await apiClient.get<SuccessCriterion[]>("/criteria");
    return response.data;
}

export async function createCriterion(data: {
    poc: { id: number };
    description: string;
}): Promise<SuccessCriterion> {
    const response = await apiClient.post<SuccessCriterion>("/criteria", {
        ...data,
        done: false,
    });
    return response.data;
}

export async function updateCriterion(id: number, data: {
    description: string;
    done: boolean;
}): Promise<SuccessCriterion> {
    const response = await apiClient.put<SuccessCriterion>(`/criteria/${id}`, data);
    return response.data;
}

export async function deleteCriterion(id: number): Promise<void> {
    await apiClient.delete(`/criteria/${id}`);
}
