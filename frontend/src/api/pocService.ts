import { apiClient } from "./client";
import type { Poc } from "../types";

export async function getPocs(): Promise<Poc[]> {
    const response = await apiClient.get<Poc[]>("/pocs");
    return response.data;
}

export async function getPocById(id: number): Promise<Poc> {
    const response = await apiClient.get<Poc>(`/pocs/${id}`);
    return response.data;
}

export async function createPoc(data: {
    customer: { id: number };
    productCode: string | null;
    title: string;
    startDate: string;
    endDate: string;
    status: string;
    owners: string[];
}): Promise<Poc> {
    const response = await apiClient.post<Poc>("/pocs", data);
    return response.data;
}

export async function updatePoc(id: number, data: {
    customer: { id: number };
    productCode: string | null;
    title: string;
    startDate: string;
    endDate: string;
    status: string;
    owners: string[];
}): Promise<Poc> {
    const response = await apiClient.put<Poc>(`/pocs/${id}`, data);
    return response.data;
}

export async function deletePoc(id: number): Promise<void> {
    await apiClient.delete(`/pocs/${id}`);
}