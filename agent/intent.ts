/**
 * ============================================
 * ARENIA - INTENT PARSER
 * ============================================
 * 
 * 🎯 WHAT IS INTENT PARSING?
 * 
 * When a user types something like "I want to play pickleball",
 * we need to understand what they WANT. This is called "intent parsing".
 * 
 * User says: "book pickleball tomorrow"
 * We figure out: Intent = SEARCH_SPORT, sport = "pickleball"
 * 
 * ============================================
 * HOW IT WORKS (Two-Step Strategy)
 * ============================================
 * 
 * Step 1: Try RULE-BASED parsing first
 *   - Fast! Uses regex patterns to match keywords
 *   - If "pickleball" appears → SEARCH_SPORT intent
 *   - Works offline, no API needed
 * 
 * Step 2: If rules fail, try GEMINI AI
 *   - More expensive (API call)
 *   - But understands more natural language
 *   - "I'm thinking of playing paddle ball" → understands it's pickleball
 * 
 * Why this order? Rules are fast and free. AI is slow and costs money.
 * We only use AI when the simple rules don't work.
 * 
 * ============================================
 */

import { IntentResult } from "./state";
import { parseWithRules } from "../lib/rules";
import { extractIntentWithGemini } from "../lib/gemini";

/**
 * How confident must the rule-based parser be?
 * If it's less confident than this, we ask Gemini instead.
 * 
 * 0.6 = 60% confident (pretty low bar, so rules get tried first)
 */
const CONFIDENCE_THRESHOLD = 0.6;

/**
 * THE MAIN FUNCTION: Parse user input to extract intent
 * 
 * @param input - What the user typed (like "book pickleball")
 * @returns An IntentResult with what they want to do
 * 
 * Example:
 *   parseIntent("I want to play pickleball")
 *   → { intent: "SEARCH_SPORT", confidence: 0.9, payload: { sport: "pickleball" } }
 */
export async function parseIntent(input: string): Promise<IntentResult> {
    // Handle empty input
    if (!input || input.trim().length === 0) {
        return {
            intent: "UNKNOWN",
            confidence: 0,
            payload: {},
        };
    }

    // ========================================
    // STEP 1: Try rule-based parsing (fast!)
    // ========================================
    const ruleResult = parseWithRules(input);

    // If rules worked and we're confident enough, use that result
    if (ruleResult && ruleResult.confidence >= CONFIDENCE_THRESHOLD) {
        console.log("[Intent] Rule-based match:", ruleResult);
        return ruleResult;
    }

    // ========================================
    // STEP 2: Fall back to Gemini AI
    // ========================================
    console.log("[Intent] Rule-based failed, trying Gemini...");
    const geminiResult = await extractIntentWithGemini(input);
    console.log("[Intent] Gemini result:", geminiResult);

    return geminiResult;
}

/**
 * Parse intent synchronously (rules only, no AI)
 * 
 * Use this when you don't want to wait for an API call.
 * Returns null if rules can't figure it out.
 */
export function parseIntentSync(input: string): IntentResult | null {
    return parseWithRules(input);
}
