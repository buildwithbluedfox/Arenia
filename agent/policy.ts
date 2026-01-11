/**
 * ============================================
 * ARENIA - POLICY GUARDS
 * ============================================
 * 
 * 🎯 WHAT ARE POLICIES?
 * 
 * Policies are RULES that prevent the user from doing things
 * that don't make sense. They're like a bouncer at a club!
 * 
 * Examples:
 * - Can't select a venue before picking a sport
 * - Can't pay before picking a time slot
 * - Can't confirm payment twice
 * 
 * ============================================
 * WHY HAVE POLICIES?
 * ============================================
 * 
 * 1. PREVENT BUGS: Users might type random things at any step
 * 2. GUIDE THE USER: When something isn't allowed, we tell them what to do
 * 3. PROTECT THE DATA: Ensure the app state stays valid
 * 
 * ============================================
 */

import { AgentState, IntentResult, getStepNumber } from "./state";

// ============================================
// POLICY RESULT TYPE
// ============================================

/**
 * What the policy check returns
 */
export interface PolicyResult {
    allowed: boolean; // Can the user do this?
    message?: string; // If not, why? (shown to user)
}

// ============================================
// MAIN POLICY VALIDATOR
// ============================================

/**
 * Check if an intent is allowed given the current state
 * 
 * @param state - Current app state
 * @param intent - What the user wants to do
 * @returns PolicyResult - whether it's allowed and why not
 */
export function validateIntent(
    state: AgentState,
    intent: IntentResult
): PolicyResult {
    switch (intent.intent) {
        // ========================================
        // SEARCH for a sport
        // ========================================
        case "SEARCH_SPORT":
            // You can search anytime - no restrictions!
            return { allowed: true };

        // ========================================
        // SELECT a venue
        // ========================================
        case "SELECT_VENUE":
            // Must have picked a sport first
            if (!state.sport) {
                return {
                    allowed: false,
                    message: "What sport are you looking to play? Pickleball or Box Cricket?",
                };
            }
            // Must have venues loaded
            if (!state.venues || state.venues.length === 0) {
                return {
                    allowed: false,
                    message: "Let me find some venues for you first. Which sport?",
                };
            }
            return { allowed: true };

        // ========================================
        // SELECT a time slot
        // ========================================
        case "SELECT_TIME":
            // Must have picked a venue first
            if (!state.venue) {
                return {
                    allowed: false,
                    message: "Pick a venue first, then we'll find available slots.",
                };
            }
            return { allowed: true };

        // ========================================
        // SPECIFY player count
        // ========================================
        case "SELECT_PLAYERS":
            // Must have picked a time first
            if (!state.time) {
                return {
                    allowed: false,
                    message: "When do you want to play? Pick a time slot first.",
                };
            }
            return { allowed: true };

        // ========================================
        // CONFIRM payment
        // ========================================
        case "CONFIRM_PAYMENT":
            // Must have ALL the booking details
            if (!state.venue) {
                return {
                    allowed: false,
                    message: "You haven't selected a venue yet.",
                };
            }
            if (!state.time) {
                return {
                    allowed: false,
                    message: "When do you want to play?",
                };
            }
            if (!state.players) {
                return {
                    allowed: false,
                    message: "How many people are playing?",
                };
            }
            // Can't pay twice!
            if (state.paymentStatus === "success") {
                return {
                    allowed: false,
                    message: "Payment already completed! Your slot is confirmed.",
                };
            }
            // Can't pay while payment is processing
            if (state.paymentStatus === "pending") {
                return {
                    allowed: false,
                    message: "Payment is being processed...",
                };
            }
            return { allowed: true };

        // ========================================
        // RESET (start over)
        // ========================================
        case "RESET_FLOW":
            // You can always start over
            return { allowed: true };

        // ========================================
        // UNKNOWN intent
        // ========================================
        case "UNKNOWN":
            // We didn't understand - prompt the user
            return {
                allowed: false,
                message: "I didn't quite catch that. Try something like 'book pickleball' or 'show venues'.",
            };

        // ========================================
        // Default: allow anything we didn't explicitly handle
        // ========================================
        default:
            return { allowed: true };
    }
}

// ============================================
// STEP JUMP VALIDATOR
// ============================================

/**
 * Check if user can skip to a specific step
 * 
 * For example: Can they jump from "search" directly to "payment"?
 * Answer: No! They need to complete the steps in between.
 * 
 * @param state - Current state
 * @param targetStep - Where they want to go
 * @returns PolicyResult
 */
export function canJumpToStep(
    state: AgentState,
    targetStep: string
): PolicyResult {
    const currentStepIndex = getStepNumber(state.step);
    const targetStepIndex = getStepNumber(targetStep as any);

    // Going BACKWARD is always fine (like going back to change the venue)
    if (targetStepIndex <= currentStepIndex) {
        return { allowed: true };
    }

    // Going FORWARD requires having the necessary data
    switch (targetStep) {
        case "select_venue":
            if (!state.sport) {
                return { allowed: false, message: "Choose a sport first." };
            }
            break;
        case "select_time":
            if (!state.venue) {
                return { allowed: false, message: "Select a venue first." };
            }
            break;
        case "select_players":
            if (!state.time) {
                return { allowed: false, message: "Pick a time slot first." };
            }
            break;
        case "payment":
            if (!state.players) {
                return { allowed: false, message: "How many players?" };
            }
            break;
    }

    return { allowed: true };
}
