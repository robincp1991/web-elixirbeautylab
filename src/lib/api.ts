const API_BASE_URL = import.meta.env.API_BASE_URL?.replace(/\/+$/, "")
    || (import.meta.env.DEV ? "http://localhost:8787" : "https://api.elixirbeautylab.com");

export interface Service {
    id: string;
    name: string;
    slug: string;
    category: string;
    description: string;
    benefits: string[];
    price: number;
    duration: number | null;
    sort_order: number;
    active: boolean;
}

export interface FAQ {
    id: string;
    question: string;
    answer: string;
    category: string;
    sort_order: number;
    active: boolean;
}

export interface BusinessHour {
    day_order: number;
    day: string;
    hours: string;
    is_closed: boolean;
    updated_date: string | null;
}

interface ApiResponse<T> {
    success: boolean;
    result: T;
}

export async function apiFetch<T>(path: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        headers: { Accept: "application/json" },
    });

    if (!response.ok) {
        throw new Error(`API request failed (${response.status}): ${path}`);
    }

    const payload = await response.json() as ApiResponse<T>;
    if (!payload.success) throw new Error(`API returned an unsuccessful response: ${path}`);
    return payload.result;
}

export function getServices() {
    return apiFetch<Service[]>("/api/v1/services");
}

export function getFAQs() {
    return apiFetch<FAQ[]>("/api/v1/faqs?limit=100");
}

export function getBusinessHours() {
    return apiFetch<BusinessHour[]>("/api/v1/business-hours");
}
