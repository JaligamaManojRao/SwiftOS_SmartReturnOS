export interface Product {
    id: string;
    name: string;
    image: string;
    size: string;
    price: number;
    deliveredDate: string;
}

export interface Order {
    id: string;
    email: string;
    phone: string;
    items: Product[];
}

export const MOCK_ORDERS: Order[] = [
    {
        id: "ORD-12345",
        email: "user@example.com",
        phone: "1234567890",
        items: [
            {
                id: "p1",
                name: "Premium Cotton Tee",
                image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
                size: "L",
                price: 45,
                deliveredDate: "Oct 24, 2023",
            },
            {
                id: "p2",
                name: "Technical Knit Joggers",
                image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=800&auto=format&fit=crop",
                size: "M",
                price: 85,
                deliveredDate: "Oct 24, 2023",
            }
        ]
    }
];

export const TRUST_SCORES = {
    HIGH: { score: 82, label: "High Trust", color: "text-green-600 bg-green-50 border-green-200" },
    MEDIUM: { score: 55, label: "Medium Trust", color: "text-yellow-600 bg-yellow-50 border-yellow-200" },
    LOW: { score: 22, label: "Low Trust", color: "text-red-600 bg-red-50 border-red-200" },
};

export const REASONS = [
    { id: "size_small", label: "Size too small" },
    { id: "size_large", label: "Size too large" },
    { id: "damaged", label: "Damaged item" },
    { id: "wrong_item", label: "Wrong item received" },
    { id: "changed_mind", label: "Changed my mind" },
    { id: "other", label: "Other" },
];

export const MOCK_USERS = [
    { email: "tier1@example.com", tier: 1, score: 85, name: "Alice Good", role: "customer" },
    { email: "tier2@example.com", tier: 2, score: 60, name: "Bob Mid", role: "customer" },
    { email: "tier3@example.com", tier: 3, score: 30, name: "Charlie Bad", role: "customer" }
];

export interface Ticket {
    id: string;
    orderId: string;
    user: string;
    status: 'pending' | 'approved' | 'rejected' | 'flagged';
    description: string;
    evidenceImage: string;
    aiAnalysis: {
        isDamaged: boolean;
        damageType: string;
        fraudScore: number;
        confidence: number;
    };
    greenChoice: boolean;
    createdAt: string;
}

export const MOCK_TICKETS: Ticket[] = [
    {
        id: "TCK-8821",
        orderId: "ORD-12345",
        user: "Bob Mid",
        status: "pending",
        description: "Zipper is stuck and fabric torn.",
        evidenceImage: "https://images.unsplash.com/photo-1551028919-ac66c5f8b63b?w=800&q=80",
        aiAnalysis: {
            isDamaged: true,
            damageType: "Tear/Rip",
            fraudScore: 0.4,
            confidence: 0.88
        },
        greenChoice: true,
        createdAt: new Date().toISOString()
    }
];

export const ADMIN_STATS = {
    totalReturns: 1240,
    refundsAvoided: 842,
    exchangesCount: 615,
    fraudCases: 12,
    revenueSaved: 42500,
    monthlyData: [
        { month: 'Jan', returns: 45, exchanges: 30 },
        { month: 'Feb', returns: 52, exchanges: 35 },
        { month: 'Mar', returns: 48, exchanges: 40 },
        { month: 'Apr', returns: 61, exchanges: 45 },
        { month: 'May', returns: 55, exchanges: 50 },
        { month: 'Jun', returns: 67, exchanges: 55 },
    ]
};
