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
        primary: "#17302a", // Bottle green
        secondary: "#5d6259",
        accent: "#8a6a2f", // Brass
        background: "#f3f4f2",
        foreground: "#1a1e1b",
    },
    font: "var(--font-sans)",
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
            background: "#f3f4f2",
            foreground: "#111111",
        },
        font: "var(--font-sans)",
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
            background: "#f3f4f2",
            foreground: "#333333",
        },
        font: "var(--font-sans)",
        tone: "friendly",
        currency: { code: "INR", symbol: "₹" },
    },
};
