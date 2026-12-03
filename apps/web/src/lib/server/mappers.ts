import type { orders, tickets } from "@/db/schema";
import type { OrderHistoryItem } from "@swiftos/shared";

export function toOrder(row: typeof orders.$inferSelect, returns?: OrderHistoryItem["returns"]): OrderHistoryItem {
    return {
        id: row.id,
        email: row.customerEmail,
        phone: row.phone,
        items: row.items as OrderHistoryItem["items"],
        status: row.status as OrderHistoryItem["status"],
        orderDate: row.orderDate,
        deliveredDate: row.deliveredDate ?? undefined,
        total: Number(row.total),
        returnWindowDays: row.returnWindowDays,
        eligibility: row.eligibility as OrderHistoryItem["eligibility"],
        ...(returns ? { returns } : {}),
    };
}

/** Public ticket shape used by the Ops UI. */
export function toTicket(row: typeof tickets.$inferSelect) {
    return {
        id: row.id,
        order_id: row.orderId,
        product_id: row.productId,
        status: row.status,
        description: row.description,
        ai_analysis: row.aiAnalysis,
        image_url: row.imageKey || row.userImageData ? `/api/tickets/${encodeURIComponent(row.id)}/image` : "",
        product_image_url: row.productImageUrl,
        resolution: row.resolution,
        green_choice: row.greenChoice,
        created_at: row.createdAt.toISOString(),
        assigned_slot: row.assignedSlot?.toISOString(),
    };
}
