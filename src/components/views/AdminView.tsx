"use client";

import AdminDashboard from "./AdminDashboard";
import { ADMIN_STATS } from "@/data/mockData";

export function AdminView() {
    return <AdminDashboard data={ADMIN_STATS} />;
}
