import { pgTable, serial, text, integer, boolean, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";

export type Role = "customer" | "staff" | "admin";
export type TicketStatus = "pending" | "approved" | "rejected" | "flagged";

export interface AiAnalysis {
    is_damaged: boolean;
    damage_type: string;
    fraud_risk_score: number;
    defect_confidence: number;
    is_minor: boolean;
}

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    role: text("role").$type<Role>().notNull().default("customer"),
    passwordHash: text("password_hash"),
    tier: integer("tier").notNull().default(1),
    score: integer("score").notNull().default(82),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
    tokenHash: text("token_hash").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rateLimits = pgTable("rate_limits", {
    key: text("key").primaryKey(),
    count: integer("count").notNull().default(0),
    resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const otpCodes = pgTable("otp_codes", {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    attempts: integer("attempts").notNull().default(0),
    consumed: boolean("consumed").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable("orders", {
    id: text("id").primaryKey(),
    customerEmail: text("customer_email").notNull(),
    status: text("status").notNull(),
    orderDate: text("order_date").notNull(),
    deliveredDate: text("delivered_date"),
    total: numeric("total", { precision: 10, scale: 2 }).notNull(),
    returnWindowDays: integer("return_window_days").notNull(),
    eligibility: text("eligibility").notNull(),
    phone: text("phone").notNull().default(""),
    items: jsonb("items").$type<unknown[]>().notNull(),
});

export const slots = pgTable("slots", {
    id: serial("id").primaryKey(),
    time: timestamp("time", { withTimezone: true }).notNull().unique(),
    isBooked: boolean("is_booked").notNull().default(false),
});

export const tickets = pgTable("tickets", {
    id: text("id").primaryKey(),
    orderId: text("order_id").notNull(),
    customerEmail: text("customer_email").notNull(),
    productId: text("product_id").notNull(),
    status: text("status").$type<TicketStatus>().notNull().default("pending"),
    description: text("description").notNull().default(""),
    aiAnalysis: jsonb("ai_analysis").$type<AiAnalysis>().notNull(),
    userImageData: text("user_image_data").notNull().default(""),
    imageKey: text("image_key").notNull().default(""),
    imageType: text("image_type").notNull().default(""),
    resolution: text("resolution").$type<"" | "exchange" | "refund">().notNull().default(""),
    productImageUrl: text("product_image_url").notNull().default(""),
    greenChoice: boolean("green_choice").notNull().default(true),
    assignedSlot: timestamp("assigned_slot", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
