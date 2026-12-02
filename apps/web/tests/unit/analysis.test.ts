import { describe, expect, it } from "vitest";
import { analyseReturn, heuristicAnalysis } from "@/lib/server/analysis";

describe("heuristicAnalysis", () => {
    it("flags tears as not minor", () => {
        const r = heuristicAnalysis("The fabric is torn at the hem", true);
        expect(r.damage_type).toBe("Tear/Rip");
        expect(r.is_minor).toBe(false);
        expect(r.is_damaged).toBe(true);
    });

    it("recognises hardware and stitching issues as minor", () => {
        const r = heuristicAnalysis("zipper stuck", true);
        expect(r.damage_type).toBe("Hardware/Stitching");
        expect(r.is_minor).toBe(true);
    });

    it("keeps scores between 0 and 1", () => {
        for (const text of ["", "tear", "stain", "something else"]) {
            const r = heuristicAnalysis(text, text.length > 2);
            for (const v of [r.fraud_risk_score, r.defect_confidence]) {
                expect(v).toBeGreaterThanOrEqual(0);
                expect(v).toBeLessThanOrEqual(1);
            }
        }
    });

    it("treats a missing photo with no description as higher risk", () => {
        expect(heuristicAnalysis("", false).fraud_risk_score).toBeGreaterThan(heuristicAnalysis("", true).fraud_risk_score);
    });
});

describe("analyseReturn", () => {
    it("falls back to the heuristic when no Gemini key is configured", async () => {
        delete process.env.GEMINI_API_KEY;
        const r = await analyseReturn("big stain on the front", "AAAA", "image/png");
        expect(r.damage_type).toBe("Stain");
    });
});
