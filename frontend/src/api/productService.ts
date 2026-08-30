import { apiClient } from "./client";
import type { ManagedProduct, Product } from "../types";

export async function getProducts(): Promise<ManagedProduct[]> {
    const response = await apiClient.get<ManagedProduct[]>("/products");
    return response.data;
}

export async function createProduct(data: {
    code: string;
    name: string;
    description: string;
}): Promise<Product> {
    const response = await apiClient.post<Product>("/products", data);
    return response.data;
}

export async function updateProduct(id: number, data: {
    code: string;
    name: string;
    description: string;
}): Promise<Product> {
    const response = await apiClient.put<Product>(`/products/${id}`, data);
    return response.data;
}

export async function deleteProduct(id: number): Promise<void> {
    await apiClient.delete(`/products/${id}`);
}
