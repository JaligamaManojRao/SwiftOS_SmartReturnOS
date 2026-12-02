import type { AiAnalysis } from "@/db/schema";

const DAMAGE_KEYWORDS: Array<[RegExp, string, boolean]> = [
    [/tear|torn|rip|hole/i, "Tear/Rip", false],
    [/zip|zipper|button|stitch|seam/i, "Hardware/Stitching", true],
    [/stain|dirty|mark|spill/i, "Stain", true],
    [/shrunk|fade|colou?r/i, "Fabric/Colour", true],
];

/** Deterministic heuristic analysis used when no Gemini key is configured. */
export function heuristicAnalysis(description: string, hasImage: boolean): AiAnalysis {
    const hit = DAMAGE_KEYWORDS.find(([re]) => re.test(description));
    const base = hit ? 0.9 : hasImage ? 0.7 : 0.4;
    return {
        is_damaged: Boolean(hit) || hasImage,
        damage_type: hit ? hit[1] : hasImage ? "Physical Wear" : "Unverified",
        fraud_risk_score: hit ? 0.1 : hasImage ? 0.2 : 0.6,
        defect_confidence: base,
        is_minor: hit ? hit[2] : true,
    };
}

async function geminiAnalysis(description: string, imageBase64: string, mimeType: string): Promise<AiAnalysis | null> {
    const key = process.env.GEMINI_API_KEY;
    if (!key || !imageBase64) return null;
    const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
    try {
        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-goog-api-key": key },
                body: JSON.stringify({
                    contents: [{
                        parts: [
                            { text: `You inspect product-return photos. Customer says: "${description}". Reply with JSON only: {"is_damaged":boolean,"damage_type":string,"fraud_risk_score":number 0-1,"defect_confidence":number 0-1,"is_minor":boolean}` },
                            { inline_data: { mime_type: mimeType, data: imageBase64 } },
                        ],
                    }],
                    generationConfig: { responseMimeType: "application/json" },
                }),
                signal: AbortSignal.timeout(15000),
            },
        );
        if (!res.ok) return null;
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        const p = JSON.parse(text);
        const clamp = (n: unknown) => Math.min(1, Math.max(0, Number(n) || 0));
        return {
            is_damaged: Boolean(p.is_damaged),
            damage_type: String(p.damage_type || "Unknown").slice(0, 80),
            fraud_risk_score: clamp(p.fraud_risk_score),
            defect_confidence: clamp(p.defect_confidence),
            is_minor: Boolean(p.is_minor),
        };
    } catch {
        return null;
    }
}

export async function analyseReturn(description: string, imageBase64: string, mimeType = "image/jpeg"): Promise<AiAnalysis> {
    return (await geminiAnalysis(description, imageBase64, mimeType)) ?? heuristicAnalysis(description, Boolean(imageBase64));
}
