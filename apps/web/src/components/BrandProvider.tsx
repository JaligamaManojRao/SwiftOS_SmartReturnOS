"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { BrandConfig, DEFAULT_BRAND_CONFIG } from '@/config/brandConfig';

interface BrandContextType {
    config: BrandConfig;
    setBrand: (brand: BrandConfig) => void;
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

export function BrandProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<BrandConfig>(DEFAULT_BRAND_CONFIG);

    useEffect(() => {
        const root = document.documentElement;
        root.style.setProperty('--primary', config.colors.primary);
        root.style.setProperty('--secondary', config.colors.secondary);
        root.style.setProperty('--accent', config.colors.accent);
        root.style.setProperty('--background', config.colors.background);
        root.style.setProperty('--foreground', config.colors.foreground);
        // You could also add font family here if needed
    }, [config]);

    return (
        <BrandContext.Provider value={{ config, setBrand: setConfig }}>
            {children}
        </BrandContext.Provider>
    );
}

export const useBrand = () => {
    const context = useContext(BrandContext);
    if (!context) throw new Error('useBrand must be used within BrandProvider');
    return context;
};
