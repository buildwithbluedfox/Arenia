/**
 * ============================================
 * ARENIA - GEMINI AI INTEGRATION
 * ============================================
 * 
 * 🎯 WHAT IS THIS?
 * 
 * This file uses Google's Gemini AI to understand complex user input
 * that our simple regex rules (in rules.ts) couldn't parse.
 * 
 * ============================================
 * HOW AI INTENT EXTRACTION WORKS
 * ============================================
 * 
 * 1. We send Gemini a PROMPT with instructions:
 *    "You're an intent extraction system. Given this user text,
 *     tell me what they want to do."
 * 
 * 2. Gemini returns structured JSON like:
 *    { "intent": "SEARCH_SPORT", "confidence": 0.9, "payload": { "sport": "pickleball" } }
 * 
 * 3. We parse that JSON and use it!
 * 
 * ============================================
 * WHEN IS THIS USED?
 * ============================================
 * 
 * Only as a FALLBACK when rule-based parsing fails!
 * - "pickleball" → Rules handle this (fast, free)
 * - "I'm thinking maybe paddle ball sometime" → Gemini handles this
 * 
 * ============================================
 * IMPORTANT NOTES
 * ============================================
 * 
 * ⚠️ API KEY: The key below should be in an environment variable!
 *    This is hard-coded for demo purposes only.
 *    In production, NEVER put API keys in code.
 * 
 * ⚠️ COSTS: Each Gemini call costs money (or uses quota).
 *    That's why we try rules first!
 * 
 * ============================================
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { IntentResult, IntentType } from "../agent/state";

// ============================================
// CONFIGURATION
// ============================================

/**
 * ⚠️ TODO: Move this to an environment variable!
 * 
 * In production, you would use:
 *   const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
 * 
 * And set the key in a .env file (which is NOT committed to git)
 */
const GEMINI_API_KEY = "AIzaSyDI0xr70SCHiWkDgBsJuUHGeDC4cAuKTWo";

// Create the Gemini AI client
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

// Configure the model
const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-exp", // Fast, efficient model
    generationConfig: {
        temperature: 0.1, // Low temperature = more deterministic/consistent
        topP: 0.8,
        maxOutputTokens: 256, // We only need a short response
    },
});

// ============================================
// THE PROMPT
// ============================================

/**
 * This prompt tells Gemini exactly what to do
 * 
 * Key points:
 * 1. We tell it what app this is for (sports booking)
 * 2. We list all possible intents
 * 3. We specify the exact JSON format we want
 * 4. We say "No markdown, no explanations" - just JSON
 * 
 * Good prompts are CRITICAL for AI accuracy!
 */
const INTENT_EXTRACTION_PROMPT = `You are an intent extraction system for a sports slot booking app called Arenia.
Your job is to extract user intent from natural language input.

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, no explanations.

Allowed intents:
- SEARCH_SPORT: User wants to search for a sport (pickleball or box_cricket)
- SELECT_VENUE: User wants to select a venue (extract venue index or name)
- SELECT_TIME: User wants to select a time slot (extract start/end times)
- SELECT_PLAYERS: User wants to specify number of players (extract count)
- CONFIRM_PAYMENT: User wants to confirm and pay for booking
- RESET_FLOW: User wants to start over or cancel
- UNKNOWN: Cannot determine intent

Response Schema:
{
  "intent": "INTENT_TYPE",
  "confidence": 0.0 to 1.0,
  "payload": {
    // For SEARCH_SPORT: { "sport": "pickleball" | "box_cricket" }
    // For SELECT_VENUE: { "venueIndex": number } or { "venueName": string }
    // For SELECT_TIME: { "start": "HH:MM", "end": "HH:MM" } or { "slotIndex": number }
    // For SELECT_PLAYERS: { "players": number }
    // For others: {}
  }
}

User input: `;

// ============================================
// MAIN FUNCTION
// ============================================

/**
 * Extract intent from user input using Gemini AI
 * 
 * @param input - What the user typed
 * @returns IntentResult with the extracted intent
 * 
 * Example:
 *   extractIntentWithGemini("I'm thinking about playing paddle ball")
 *   → { intent: "SEARCH_SPORT", confidence: 0.85, payload: { sport: "pickleball" } }
 */
export async function extractIntentWithGemini(
    input: string
): Promise<IntentResult> {
    try {
        // Build the full prompt with user input
        const prompt = INTENT_EXTRACTION_PROMPT + `"${input}"`;

        // Call the Gemini API
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text().trim();

        // Clean up the response (sometimes Gemini wraps in markdown code blocks)
        let cleanedText = text;
        if (text.startsWith("```")) {
            cleanedText = text
                .replace(/^```(?:json)?\n?/, "") // Remove opening ```json
                .replace(/\n?```$/, ""); // Remove closing ```
        }

        // Parse the JSON response
        const parsed = JSON.parse(cleanedText) as IntentResult;

        // Validate that the response has the right structure
        if (!isValidIntentResult(parsed)) {
            console.warn("Invalid Gemini response structure:", parsed);
            return createUnknownIntent();
        }

        return parsed;
    } catch (error) {
        // Something went wrong - return unknown intent
        console.error("Gemini API error:", error);
        return createUnknownIntent();
    }
}

// ============================================
// VALIDATION
// ============================================

/**
 * List of valid intent types (for validation)
 */
const VALID_INTENTS: IntentType[] = [
    "SEARCH_SPORT",
    "SELECT_VENUE",
    "SELECT_TIME",
    "SELECT_PLAYERS",
    "CONFIRM_PAYMENT",
    "RESET_FLOW",
    "UNKNOWN",
];

/**
 * Check if the Gemini response has the correct structure
 * 
 * We need:
 * - intent: one of the valid intent types
 * - confidence: a number between 0 and 1
 * - payload: an object
 */
function isValidIntentResult(result: unknown): result is IntentResult {
    if (typeof result !== "object" || result === null) return false;

    const r = result as Record<string, unknown>;

    return (
        typeof r.intent === "string" &&
        VALID_INTENTS.includes(r.intent as IntentType) &&
        typeof r.confidence === "number" &&
        r.confidence >= 0 &&
        r.confidence <= 1 &&
        typeof r.payload === "object"
    );
}

/**
 * Create a default "unknown" intent result
 * Used when we can't figure out what the user wants
 */
function createUnknownIntent(): IntentResult {
    return {
        intent: "UNKNOWN",
        confidence: 0,
        payload: {},
    };
}
