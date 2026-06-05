import { Order, MOCK_ORDERS, Product } from '@/data/mockData';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface OrderHistoryItem extends Order {
    status: 'delivered' | 'in-transit' | 'returned' | 'cancelled';
    orderDate: string;
    deliveredDate?: string;
    total: number;
    returnWindowDays: number;
    eligibility: 'eligible' | 'final-sale' | 'exchange-only';
}

export interface CustomerProfile {
    id: string;
    name: string;
    email: string;
    trustScore: number;
    returnFrequency: number; // returns per 10 orders
    walletBalance: number;
    currency: string;
}

const MOCK_CUSTOMER: CustomerProfile = {
    id: "cust_1",
    name: "Alex Johnson",
    email: "user@example.com",
    trustScore: 82,
    returnFrequency: 1.2,
    walletBalance: 25.50,
    currency: "USD",
};

const MOCK_ORDER_HISTORY: OrderHistoryItem[] = [
    {
        ...MOCK_ORDERS[0],
        status: 'delivered',
        orderDate: 'Oct 15, 2023',
        deliveredDate: 'Oct 24, 2023',
        total: 130.00,
        returnWindowDays: 3, // 3 days left
        eligibility: 'eligible',
    },
    {
        id: "ORD-99887",
        email: "user@example.com",
        phone: "1234567890",
        status: 'in-transit',
        orderDate: 'Nov 01, 2023',
        total: 85.00,
        returnWindowDays: 30,
        eligibility: 'eligible',
        items: [
            {
                id: "p3",
                name: "Performance Hoodie",
                image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop",
                size: "M",
                price: 85,
                deliveredDate: "Pending",
            }
        ]
    },
    {
        id: "ORD-55443",
        email: "user@example.com",
        phone: "1234567890",
        status: 'returned',
        orderDate: 'Sep 10, 2023',
        total: 45.00,
        returnWindowDays: 0,
        eligibility: 'final-sale',
        items: [
            {
                id: "p4",
                name: "Basic Tee",
                image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
                size: "S",
                price: 25,
                deliveredDate: "Sep 15, 2023",
            }
        ]
    }
];

export const mockApi = {
    login: async (email: string, otp: string) => {
        await delay(1000);
        if (otp === "1234") return { success: true, customer: MOCK_CUSTOMER };
        throw new Error("Invalid OTP");
    },

    getOrderHistory: async () => {
        await delay(800);
        return MOCK_ORDER_HISTORY;
    },

    getOrderDetails: async (orderId: string) => {
        await delay(500);
        return MOCK_ORDER_HISTORY.find(o => o.id === orderId);
    },

    submitReturn: async (data: any) => {
        await delay(2000);
        return { success: true, trackingNumber: "RET-" + Math.random().toString(36).substring(7).toUpperCase() };
    }
};
