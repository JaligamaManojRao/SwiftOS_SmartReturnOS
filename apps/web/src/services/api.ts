import type { OrderHistoryItem, Ticket } from "@swiftos/shared";

export type { OrderHistoryItem };

export class ApiError extends Error {
    constructor(message: string, public status: number) {
        super(message);
        this.name = "ApiError";
    }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    let res: Response;
    try {
        res = await fetch(`/api${path}`, {
            ...init,
            headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
        });
    } catch {
        throw new ApiError("Network error. Please check your connection and try again.", 0);
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(data?.error ?? `Request failed (${res.status})`, res.status);
    return data as T;
}

export interface AiAnalysis {
    is_damaged: boolean;
    damage_type: string;
    fraud_risk_score: number;
    defect_confidence: number;
    is_minor: boolean;
}

export interface TicketRecord {
    id: string;
    order_id: string;
    product_id: string;
    status: Ticket["status"];
    description: string;
    ai_analysis: AiAnalysis;
    user_image_data: string;
    product_image_url: string;
    green_choice: boolean;
    created_at: string;
    assigned_slot?: string;
}

export interface Slot {
    id: string;
    time: string;
    is_booked: boolean;
}

export interface VerifyResponse {
    id: string;
    status: Ticket["status"];
    ai_analysis: AiAnalysis;
    qr_data: string;
}

export const api = {
    login: (email: string, otp: string) =>
        request<{ success: boolean; user: { email: string; name: string; tier: number; score: number; role: string } }>(
            "/auth/verify",
            { method: "POST", body: JSON.stringify({ email, otp }) },
        ),
    getOrderHistory: () => request<OrderHistoryItem[]>("/orders"),
    verifyReturn: (payload: { order_id: string; description: string; image_base64: string; product_id?: string }) =>
        request<VerifyResponse>("/verify", { method: "POST", body: JSON.stringify(payload) }),
    getSlots: () => request<Slot[]>("/schedule/slots"),
    bookSlot: (ticket_id: string, slot: string) =>
        request<{ ticket_id: string; assigned_slot: string }>("/schedule/book", {
            method: "POST",
            body: JSON.stringify({ ticket_id, slot }),
        }),
    getTickets: () => request<TicketRecord[]>("/tickets"),
    updateTicket: (id: string, status: Ticket["status"]) =>
        request<TicketRecord>(`/tickets/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
