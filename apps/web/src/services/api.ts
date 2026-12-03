import type { OrderHistoryItem, Ticket } from "@swiftos/shared";

export type { OrderHistoryItem };

export class ApiError extends Error {
    constructor(message: string, public status: number) {
        super(message);
        this.name = "ApiError";
    }
}

export const UNAUTHORIZED_EVENT = "swiftos:unauthorized";

export interface SessionUser {
    id: number;
    email: string;
    name: string;
    role: "customer" | "staff" | "admin";
    tier: number;
    score: number;
}

async function request<T>(path: string, init?: RequestInit, opts: { silent401?: boolean } = {}): Promise<T> {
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
    if (res.status === 401 && !opts.silent401 && typeof window !== "undefined") {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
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
    image_url: string;
    product_image_url: string;
    resolution: "" | "exchange" | "refund";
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

export interface AdminStats {
    totalReturns: number;
    exchangesCount: number;
    pendingTickets: number;
    approvedTickets: number;
    rejectedTickets: number;
    flaggedTickets: number;
    revenueKept: number;
    /** Percent change over the previous 30 days, or null when there is nothing to compare. */
    returnsTrend: number | null;
    exchangesTrend: number | null;
    monthlyData: { month: string; returns: number; exchanges: number }[];
    alerts: { id: string; customer: string; status: string; risk: number | null; reason: string; created_at: string }[];
}

export interface ReturnSummary {
    id: string;
    order_id: string;
    product_id: string;
    product_name: string;
    product_image_url: string;
    status: Ticket["status"];
    resolution: "" | "exchange" | "refund";
    assigned_slot: string | null;
    created_at: string;
}

const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

export const api = {
    me: () => request<{ user: SessionUser | null }>("/auth/me", undefined, { silent401: true }),
    requestOtp: (email: string) => request<{ sent: boolean; dev_code?: string }>("/auth/otp", post({ email }), { silent401: true }),
    verifyOtp: (email: string, otp: string) =>
        request<{ success: boolean; user: SessionUser }>("/auth/verify", post({ email, otp }), { silent401: true }),
    staffLogin: (email: string, password: string) =>
        request<{ success: boolean; user: SessionUser }>("/auth/login", post({ email, password }), { silent401: true }),
    logout: () => request<{ success: boolean }>("/auth/logout", post({}), { silent401: true }),
    getStats: () => request<AdminStats>("/stats"),
    getOrderHistory: () => request<OrderHistoryItem[]>("/orders"),
    verifyReturn: (payload: { order_id: string; description: string; image_base64: string; product_id?: string }) =>
        request<VerifyResponse>("/verify", { method: "POST", body: JSON.stringify(payload) }),
    getSlots: () => request<Slot[]>("/schedule/slots"),
    bookSlot: (ticket_id: string, slot: string, resolution?: "exchange" | "refund") =>
        request<{ ticket_id: string; assigned_slot: string }>("/schedule/book", {
            method: "POST",
            body: JSON.stringify({ ticket_id, slot, resolution }),
        }),
    getReturns: () => request<ReturnSummary[]>("/returns"),
    getTickets: () => request<TicketRecord[]>("/tickets"),
    updateTicket: (id: string, status: Ticket["status"]) =>
        request<TicketRecord>(`/tickets/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
