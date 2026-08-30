import { apiClient } from "./client";
import type { Customer } from "../types";

export async function getCustomers(): Promise<Customer[]> {
    const response = await apiClient.get<Customer[]>("/customers");
    return response.data;
}

export async function createCustomer(
    data: Pick<Customer, "name" | "sector" | "contactName" | "contactEmail">
): Promise<Customer> {
    const response = await apiClient.post<Customer>("/customers", data);
    return response.data;
}

export async function deleteCustomer(id: number): Promise<void> {
    await apiClient.delete(`/customers/${id}`);
}

export async function updateCustomer(id: number, data: {
    name: string;
    sector: string;
    contactName: string;
    contactEmail: string;
}): Promise<Customer> {
    const response = await apiClient.put<Customer>(`/customers/${id}`, data);
    return response.data;
}