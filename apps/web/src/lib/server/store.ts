import { MOCK_TICKETS, ADMIN_STATS } from "@/data/mockData";

export type TicketStatus = "pending" | "approved" | "rejected" | "flagged";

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
    status: TicketStatus;
    description: string;
    ai_analysis: AiAnalysis;
    user_image_data: string;
    product_image_url: string;
    green_choice: boolean;
    created_at: string;
    assigned_slot?: string;
}

export interface SlotRecord {
    id: string;
    time: string;
    is_booked: boolean;
}

interface Store {
    tickets: TicketRecord[];
    slots: SlotRecord[];
}

const HOURS = [9, 11, 14, 16];

function buildSlots(): SlotRecord[] {
    const slots: SlotRecord[] = [];
    const base = new Date();
    base.setMinutes(0, 0, 0);
    for (let day = 1; day <= 3; day++) {
        for (const hour of HOURS.slice(0, 3)) {
            const d = new Date(base);
            d.setDate(base.getDate() + day);
            d.setHours(hour);
            slots.push({ id: `slot-${day}-${hour}`, time: d.toISOString(), is_booked: false });
        }
    }
    return slots;
}

function seedTickets(): TicketRecord[] {
    return MOCK_TICKETS.map((t) => ({
        id: t.id,
        order_id: t.orderId,
        product_id: "p1",
        status: t.status,
        description: t.description,
        ai_analysis: {
            is_damaged: t.aiAnalysis.isDamaged,
            damage_type: t.aiAnalysis.damageType,
            fraud_risk_score: t.aiAnalysis.fraudScore,
            defect_confidence: t.aiAnalysis.confidence,
            is_minor: false,
        },
        user_image_data: "",
        product_image_url: t.evidenceImage,
        green_choice: t.greenChoice,
        created_at: t.createdAt,
    }));
}

// Survives Next.js dev hot reloads and is shared across route handlers.
const g = globalThis as unknown as { __swiftosStore?: Store };

export function getStore(): Store {
    if (!g.__swiftosStore) {
        g.__swiftosStore = { tickets: seedTickets(), slots: buildSlots() };
    }
    return g.__swiftosStore;
}

export function getStats() {
    const { tickets } = getStore();
    return {
        ...ADMIN_STATS,
        liveTickets: tickets.length,
        pendingTickets: tickets.filter((t) => t.status === "pending").length,
    };
}
