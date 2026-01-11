/**
 * ============================================
 * ARENIA - RULE-BASED INTENT PARSING
 * ============================================
 * 
 * 🎯 WHAT IS THIS?
 * 
 * This file uses REGEX PATTERNS to understand what the user typed.
 * It's like a keyword detector - if the user says "pickleball", 
 * we know they want to search for pickleball venues.
 * 
 * ============================================
 * WHY USE REGEX INSTEAD OF AI?
 * ============================================
 * 
 * 1. FAST: Regex is instant, AI takes seconds
 * 2. FREE: No API calls, no costs
 * 3. OFFLINE: Works without internet
 * 4. PREDICTABLE: Same input always gives same output
 * 
 * We only fall back to AI (Gemini) when regex can't figure it out.
 * 
 * ============================================
 * REGEX BASICS FOR BEGINNERS
 * ============================================
 * 
 * Regex (Regular Expression) is a pattern matching language.
 * 
 * Examples:
 * - /pickleball/i → matches "pickleball" (i = ignore case)
 * - /pickle\s*ball/i → matches "pickle ball" or "pickleball" (\s* = any whitespace)
 * - /(\d+)/ → captures a number (\d = digit, + = one or more)
 * - /first|second|third/i → matches "first" OR "second" OR "third"
 * 
 * The patterns below check if user input matches any of them.
 * 
 * ============================================
 */

import { IntentResult, IntentType, SportType } from "../agent/state";

// ============================================
// SPORT PATTERNS
// ============================================

/**
 * Patterns that identify which sport the user wants
 * 
 * Example matches:
 * - "pickleball" → SEARCH_SPORT, sport: "pickleball"
 * - "I want to play cricket" → SEARCH_SPORT, sport: "box_cricket"
 */
const SPORT_PATTERNS: Record<SportType, RegExp[]> = {
    pickleball: [
        /pickleball/i, // "pickleball"
        /pickle\s*ball/i, // "pickle ball"
        /pickle/i, // Just "pickle"
    ],
    box_cricket: [
        /box\s*cricket/i, // "box cricket"
        /cricket/i, // Any mention of cricket
        /turf/i, // Cricket is often called "turf"
        /indoor\s*cricket/i, // "indoor cricket"
    ],
};

// ============================================
// VENUE SELECTION PATTERNS
// ============================================

/**
 * Patterns that identify venue selection
 * 
 * Example matches:
 * - "venue 1" → SELECT_VENUE, venueIndex: 0
 * - "first one" → SELECT_VENUE, venueIndex: 0
 * - "2" → SELECT_VENUE, venueIndex: 1
 */
const VENUE_PATTERNS = [
    /venue\s*(\d+)/i, // "venue 1", "venue 2"
    /option\s*(\d+)/i, // "option 1"
    /number\s*(\d+)/i, // "number 1"
    /(first|second|third|fourth|fifth)\s*(one|venue|option)?/i, // "first one"
    /^(\d+)$/, // Just a number like "1" or "2"
    /select\s*(\d+)/i, // "select 1"
    /choose\s*(\d+)/i, // "choose 1"
    /book\s*(\d+)/i, // "book 1"
];

// ============================================
// TIME SELECTION PATTERNS
// ============================================

/**
 * Patterns that identify time selection
 * 
 * Example matches:
 * - "4 to 5 pm" → SELECT_TIME, start: "16:00", end: "17:00"
 * - "slot 3" → SELECT_TIME, slotIndex: 2
 * - "evening" → SELECT_TIME, start: "17:00", end: "20:00"
 */
const TIME_PATTERNS = [
    /(\d{1,2})\s*(?::|\.)\s*(\d{2})?\s*(am|pm)?\s*(?:to|-)\s*(\d{1,2})\s*(?::|\.)\s*(\d{2})?\s*(am|pm)?/i,
    /(\d{1,2})\s*(am|pm)\s*(?:to|-)\s*(\d{1,2})\s*(am|pm)/i,
    /(\d{1,2})\s*(?:to|-)\s*(\d{1,2})\s*(am|pm)?/i, // "4 to 5 pm"
    /slot\s*(\d+)/i, // "slot 1"
    /morning/i, // "morning" → 9am-12pm
    /afternoon/i, // "afternoon" → 12pm-5pm
    /evening/i, // "evening" → 5pm-8pm
    /night/i, // "night" → 8pm-11pm
];

// ============================================
// PLAYER COUNT PATTERNS
// ============================================

/**
 * Patterns that identify player count
 * 
 * Example matches:
 * - "4 players" → SELECT_PLAYERS, players: 4
 * - "we are 6" → SELECT_PLAYERS, players: 6
 * - "team of 8" → SELECT_PLAYERS, players: 8
 */
const PLAYER_PATTERNS = [
    /(\d+)\s*(?:player|players|people|persons|of us|members)/i, // "4 players"
    /we\s*(?:are|have)?\s*(\d+)/i, // "we are 4"
    /(\d+)\s*(?:of\s*us)/i, // "4 of us"
    /^(\d+)$/, // Just a number
    /team\s*of\s*(\d+)/i, // "team of 4"
];

// ============================================
// PAYMENT PATTERNS
// ============================================

/**
 * Patterns that indicate user wants to pay/confirm
 */
const PAYMENT_PATTERNS = [
    /pay/i, // "pay"
    /confirm/i, // "confirm"
    /book\s*(?:now|it)/i, // "book now"
    /proceed/i, // "proceed"
    /checkout/i, // "checkout"
    /complete/i, // "complete"
    /finish/i, // "finish"
];

// ============================================
// RESET PATTERNS
// ============================================

/**
 * Patterns that indicate user wants to start over
 */
const RESET_PATTERNS = [
    /reset/i,
    /start\s*over/i,
    /cancel/i,
    /clear/i,
    /begin\s*again/i,
    /new\s*booking/i,
    /restart/i,
];

// ============================================
// ORDINAL WORD → NUMBER MAPPING
// ============================================

/**
 * Convert words like "first" to numbers
 */
const ORDINALS: Record<string, number> = {
    first: 1,
    second: 2,
    third: 3,
    fourth: 4,
    fifth: 5,
    "1st": 1,
    "2nd": 2,
    "3rd": 3,
    "4th": 4,
    "5th": 5,
};

// ============================================
// MAIN PARSER FUNCTION
// ============================================

/**
 * Try to understand user input using regex patterns
 * 
 * @param input - What the user typed
 * @returns IntentResult if we understood, null if we didn't
 */
export function parseWithRules(input: string): IntentResult | null {
    const cleanInput = input.trim().toLowerCase();

    // ========================================
    // Check for RESET first (highest priority)
    // ========================================
    if (matchesAnyPattern(cleanInput, RESET_PATTERNS)) {
        return {
            intent: "RESET_FLOW",
            confidence: 0.95,
            payload: {},
        };
    }

    // ========================================
    // Check for SPORT search
    // ========================================
    for (const [sport, patterns] of Object.entries(SPORT_PATTERNS)) {
        if (matchesAnyPattern(cleanInput, patterns)) {
            return {
                intent: "SEARCH_SPORT",
                confidence: 0.9,
                payload: { sport: sport as SportType },
            };
        }
    }

    // ========================================
    // Check for VENUE selection
    // ========================================
    const venueMatch = extractVenueSelection(cleanInput);
    if (venueMatch !== null) {
        return {
            intent: "SELECT_VENUE",
            confidence: 0.85,
            payload: { venueIndex: venueMatch },
        };
    }

    // ========================================
    // Check for TIME selection
    // ========================================
    const timeMatch = extractTimeSelection(cleanInput);
    if (timeMatch) {
        return {
            intent: "SELECT_TIME",
            confidence: 0.85,
            payload: timeMatch,
        };
    }

    // ========================================
    // Check for PLAYER count
    // ========================================
    const playerMatch = extractPlayerCount(cleanInput);
    if (playerMatch !== null) {
        return {
            intent: "SELECT_PLAYERS",
            confidence: 0.85,
            payload: { players: playerMatch },
        };
    }

    // ========================================
    // Check for PAYMENT confirmation
    // ========================================
    if (matchesAnyPattern(cleanInput, PAYMENT_PATTERNS)) {
        return {
            intent: "CONFIRM_PAYMENT",
            confidence: 0.85,
            payload: {},
        };
    }

    // ========================================
    // No match found - return null
    // ========================================
    // The caller (intent.ts) will try Gemini AI instead
    return null;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Check if input matches ANY of the given patterns
 */
function matchesAnyPattern(input: string, patterns: RegExp[]): boolean {
    return patterns.some((pattern) => pattern.test(input));
}

/**
 * Extract venue index from user input
 * Returns 0-indexed venue number, or null if no match
 */
function extractVenueSelection(input: string): number | null {
    for (const pattern of VENUE_PATTERNS) {
        const match = input.match(pattern);
        if (match) {
            // Check for word ordinals like "first"
            const ordinalWord = match[1]?.toLowerCase();
            if (ORDINALS[ordinalWord] !== undefined) {
                return ORDINALS[ordinalWord] - 1; // Convert to 0-indexed
            }
            // Check for numbers
            const numMatch = match[1] || match[0];
            const num = parseInt(numMatch, 10);
            if (!isNaN(num) && num > 0) {
                return num - 1; // Convert to 0-indexed (user says 1, we use 0)
            }
        }
    }
    return null;
}

/**
 * Extract time information from user input
 * Returns start/end times or slot index
 */
function extractTimeSelection(
    input: string
): { start: string; end: string; slotIndex?: number } | null {
    // Check for "slot N" format
    const slotMatch = input.match(/slot\s*(\d+)/i);
    if (slotMatch) {
        return { start: "", end: "", slotIndex: parseInt(slotMatch[1], 10) - 1 };
    }

    // Check for time range like "4 to 5 pm"
    const timeRangeMatch = input.match(
        /(\d{1,2})\s*(?:to|-)\s*(\d{1,2})\s*(am|pm)?/i
    );
    if (timeRangeMatch) {
        let startHour = parseInt(timeRangeMatch[1], 10);
        let endHour = parseInt(timeRangeMatch[2], 10);
        const period = timeRangeMatch[3]?.toLowerCase();

        // Convert PM hours (4 PM → 16:00)
        if (period === "pm" && startHour < 12) {
            startHour += 12;
            endHour += 12;
        }

        return {
            start: `${startHour.toString().padStart(2, "0")}:00`,
            end: `${endHour.toString().padStart(2, "0")}:00`,
        };
    }

    // Check for time-of-day keywords
    if (/morning/i.test(input)) {
        return { start: "09:00", end: "12:00" };
    }
    if (/afternoon/i.test(input)) {
        return { start: "12:00", end: "17:00" };
    }
    if (/evening/i.test(input)) {
        return { start: "17:00", end: "20:00" };
    }
    if (/night/i.test(input)) {
        return { start: "20:00", end: "23:00" };
    }

    return null;
}

/**
 * Extract player count from user input
 * Returns the count, or null if no match
 */
function extractPlayerCount(input: string): number | null {
    for (const pattern of PLAYER_PATTERNS) {
        const match = input.match(pattern);
        if (match) {
            const num = parseInt(match[1], 10);
            // Validate: must be 1-50 players
            if (!isNaN(num) && num > 0 && num <= 50) {
                return num;
            }
        }
    }
    return null;
}
