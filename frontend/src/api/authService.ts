import { apiClient } from "./client";

export interface LoginResponse {
    token: string;
    id: number;
    name: string;
    email: string;
    role: "ADMIN" | "USER";
}

export async function login(email: string, password: string): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>("/auth/login", { email, password });
    return response.data;
}