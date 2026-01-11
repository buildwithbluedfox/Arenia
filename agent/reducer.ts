/**
 * ============================================
 * ARENIA - AGENT REDUCER
 * ============================================
 * 
 * 🎯 WHAT IS A REDUCER?
 * 
 * A "reducer" is a function that takes:
 * 1. The current state (how things are now)
 * 2. An action (what you want to change)
 * 
 * And returns:
 * → A NEW state (how things will be after the change)
 * 
 * Think of it like this:
 * 
 *   OLD STATE + ACTION = NEW STATE
 *   
 *   { sport: undefined } + { type: "SET_SPORT", payload: { sport: "pickleball" } }
 *   = { sport: "pickleball" }
 * 
 * ============================================
 * WHY USE A REDUCER?
 * ============================================
 * 
 * 1. PREDICTABLE: Given the same state + action, you ALWAYS get the same result
 * 2. TRACEABLE: Every change goes through here, so you can log/debug easily
 * 3. NO SURPRISES: The function doesn't fetch data or do network calls
 *    (we call this "pure" - it just calculates the new state)
 * 
 * ============================================
 */

import {
    AgentState,
    AgentAction,
    initialAgentState,
    getStepNumber,
} from "./state";

/**
 * The main reducer function
 * 
 * This is the ONE place where state changes happen.
 * Every action type has a "case" that handles it.
 * 
 * @param state - The current app state
 * @param action - What change to make
 * @returns The new state (original state is NOT modified!)
 */
export function agentReducer(
    state: AgentState,
    action: AgentAction
): AgentState {
    // Check what type of action this is
    switch (action.type) {
        // ========================================
        // SPORT SELECTION
        // ========================================
        case "SET_SPORT":
            // User picked a sport (pickleball or box_cricket)
            // → Save the sport and move to venue selection
            return {
                ...state, // Keep everything else the same
                sport: action.payload.sport, // Set the sport
                step: "select_venue", // Move to next step
            };

        // ========================================
        // VENUE ACTIONS
        // ========================================
        case "SET_VENUES":
            // We loaded a list of venues to show the user
            return {
                ...state,
                venues: action.payload.venues,
            };

        case "SELECT_VENUE":
            // User picked a specific venue
            // → Save it and move to time selection
            return {
                ...state,
                venue: action.payload.venue,
                step: "select_time",
            };

        // ========================================
        // DATE & TIME
        // ========================================
        case "SET_DATE":
            // User picked a date
            return {
                ...state,
                date: action.payload.date,
            };

        case "SET_TIME":
            // User picked a time slot (like 2:00 PM - 3:00 PM)
            // → Save it and move to player count
            return {
                ...state,
                time: {
                    start: action.payload.start,
                    end: action.payload.end,
                },
                step: "select_players",
            };

        // ========================================
        // PLAYER COUNT
        // ========================================
        case "SET_PLAYERS":
            // User said how many people are playing
            // → Save it and move to payment
            return {
                ...state,
                players: action.payload.players,
                step: "payment",
            };

        // ========================================
        // PAYMENT FLOW
        // ========================================
        case "START_PAYMENT":
            // Payment started processing
            return {
                ...state,
                paymentStatus: "pending",
            };

        case "PAYMENT_SUCCESS":
            // Payment went through! 🎉
            // → Move to confirmation screen
            return {
                ...state,
                paymentStatus: "success",
                step: "confirmation",
            };

        case "PAYMENT_FAILED":
            // Payment didn't work 😢
            return {
                ...state,
                paymentStatus: "failed",
            };

        // ========================================
        // CHAT MESSAGES
        // ========================================
        case "ADD_MESSAGE":
            // Add a new chat message to the conversation
            return {
                ...state,
                messages: [...state.messages, action.payload],
                //         ↑ Keep old messages   ↑ Add new one at the end
            };

        // ========================================
        // LOADING STATE
        // ========================================
        case "SET_PROCESSING":
            // Show/hide the loading indicator
            return {
                ...state,
                isProcessing: action.payload,
            };

        // ========================================
        // ERROR HANDLING
        // ========================================
        case "SET_ERROR":
            // Show an error message to the user
            return {
                ...state,
                error: action.payload,
            };

        // ========================================
        // START OVER
        // ========================================
        case "RESET":
            // User wants to start fresh
            // → Reset everything BUT keep the chat history
            return {
                ...initialAgentState, // Start with fresh state
                messages: [
                    ...state.messages, // Keep old messages
                    {
                        // Add a "starting over" message
                        id: `system-${Date.now()}`,
                        type: "system",
                        content: "Starting fresh. What do you want to play?",
                        timestamp: Date.now(),
                    },
                ],
            };

        // ========================================
        // UNKNOWN ACTION
        // ========================================
        default:
            // If we don't recognize the action, return state unchanged
            return state;
    }
}

// ============================================
// HELPER: Check if step transition is valid
// ============================================

/**
 * Check if moving from one step to another is allowed
 * 
 * Rules:
 * - You can always go BACK (like going from payment back to venue)
 * - You can only go FORWARD one step at a time
 * 
 * @param currentStep - Where we are now
 * @param targetStep - Where we want to go
 * @returns true if the move is allowed
 */
export function isValidTransition(
    currentStep: string,
    targetStep: string
): boolean {
    const currentIndex = getStepNumber(currentStep as any);
    const targetIndex = getStepNumber(targetStep as any);

    // Can always go back or stay at the same step
    if (targetIndex <= currentIndex) return true;

    // Can only go forward by ONE step at a time
    // (can't skip from search directly to payment)
    return targetIndex === currentIndex + 1;
}
