export interface BrandConfig {
    name: string;
    logo: string;
    colors: {
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        foreground: string;
    };
    font: string;
    tone: 'friendly' | 'premium' | 'minimal';
    currency: {
        code: string;
        symbol: string;
    };
}

export const DEFAULT_BRAND_CONFIG: BrandConfig = {
    name: "Swift Premium",
    logo: "/logo.svg", // Placeholder for now
    colors: {
        primary: "#000000", // Sleek Black
        secondary: "#666666",
        accent: "#3B82F6", // Reliable Blue
        background: "#ffffff",
        foreground: "#0a0a0a",
    },
    font: "var(--font-inter)",
    tone: "premium",
    currency: {
        code: "USD",
        symbol: "$",
    },
};

export const BRANDS: Record<string, BrandConfig> = {
    "swiftos": DEFAULT_BRAND_CONFIG,
    "nike": {
        name: "Nike",
        logo: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg",
        colors: {
            primary: "#ff6400", // Nike Orange
            secondary: "#111111",
            accent: "#ff6400",
            background: "#ffffff",
            foreground: "#111111",
        },
        font: "var(--font-inter)",
        tone: "premium",
        currency: { code: "USD", symbol: "$" },
    },
    "nykaa": {
        name: "Nykaa",
        logo: "https://upload.wikimedia.org/wikipedia/commons/f/f9/Nykaa_Logo.svg",
        colors: {
            primary: "#ff0080", // Nykaa Pink
            secondary: "#333333",
            accent: "#ff0080",
            background: "#ffffff",
            foreground: "#333333",
        },
        font: "var(--font-inter)",
        tone: "friendly",
        currency: { code: "INR", symbol: "₹" },
    },
};
