/**
 * ============================================
 * ARENIA - UI RESOLVER
 * ============================================
 * 
 * 🎯 WHAT DOES THIS FILE DO?
 * 
 * It decides WHICH CARD to show based on the current state.
 * 
 * Think of it like a traffic controller:
 * - step = "search" → Show the SearchCard
 * - step = "select_venue" → Show the VenueListCard
 * - step = "payment" → Show the PaymentCard
 * 
 * This is what makes the UI "morph" as the user progresses!
 * 
 * ============================================
 */

import { AgentState, AgentStep } from "./state";

// ============================================
// CARD TYPES
// ============================================

/**
 * All the different card types we can show
 * Each corresponds to a step in the booking flow
 */
export type CardType =
    | "search" // Search for a sport
    | "venue_list" // List of venues to pick from
    | "time_picker" // Time slot selection
    | "player_count" // Number of players
    | "payment" // Payment confirmation
    | "confirmation"; // Booking complete!

/**
 * Configuration for how a card should be displayed
 */
export interface CardConfig {
    type: CardType; // Which card
    priority: number; // Order (lower = shown first)
    dismissible: boolean; // Can user close it?
}

// ============================================
// STEP → CARD MAPPING
// ============================================

/**
 * This is the KEY mapping!
 * It tells us which card to show for each step.
 * 
 * Simple: step "search" → card "search"
 * But some are renamed: step "select_venue" → card "venue_list"
 */
const STEP_CARDS: Record<AgentStep, CardType> = {
    search: "search",
    select_venue: "venue_list",
    select_time: "time_picker",
    select_players: "player_count",
    payment: "payment",
    confirmation: "confirmation",
};

// ============================================
// UI RESOLUTION FUNCTIONS
// ============================================

/**
 * Figure out which cards should be visible right now
 * 
 * @param state - Current app state
 * @returns Array of cards to render
 * 
 * Currently we just show one card at a time (the current step's card).
 * But this function could be extended to show multiple cards!
 */
export function resolveUI(state: AgentState): CardConfig[] {
    const cards: CardConfig[] = [];

    // Get the card for the current step
    const currentCard = STEP_CARDS[state.step];
    cards.push({
        type: currentCard,
        priority: 0, // Main card is highest priority
        dismissible: false, // Can't close the main card
    });

    // Future: Could add summary cards during payment, etc.
    // Example: if (state.step === "payment") { cards.push(summaryCard); }

    // Sort by priority (lower number = higher priority = shown first)
    return cards.sort((a, b) => a.priority - b.priority);
}

/**
 * Get the main card type for the current step
 * 
 * Simpler version of resolveUI - just returns the card type string
 * 
 * @param state - Current app state
 * @returns The CardType for this step
 */
export function getPrimaryCard(state: AgentState): CardType {
    return STEP_CARDS[state.step];
}

/**
 * Check if a specific card type should be visible
 * 
 * @param state - Current state
 * @param cardType - Card to check
 * @returns true if the card should be shown
 */
export function isCardVisible(state: AgentState, cardType: CardType): boolean {
    const visibleCards = resolveUI(state);
    return visibleCards.some((c) => c.type === cardType);
}

// ============================================
// SYSTEM MESSAGE GENERATOR
// ============================================

/**
 * Generate a friendly message when moving to a new step
 * 
 * This creates the chat messages like:
 * - "Here are some Pickleball courts near you."
 * - "Great choice! When do you want to play?"
 * 
 * @param prevStep - Where we were
 * @param newStep - Where we're going
 * @param state - Current state (for personalization)
 * @returns A message string to show the user
 */
export function getSystemResponse(
    prevStep: AgentStep,
    newStep: AgentStep,
    state: AgentState
): string {
    switch (newStep) {
        case "search":
            return "What do you want to play today?";

        case "select_venue":
            // Different messages based on sport
            if (state.sport === "pickleball") {
                return "Here are some Pickleball courts near you.";
            } else {
                return "Found these Box Cricket turfs nearby.";
            }

        case "select_time":
            // Include venue name for personalization
            return `Great choice! When do you want to play at ${state.venue?.name}?`;

        case "select_players":
            return "How many are playing?";

        case "payment":
            // Calculate total amount
            const amount = state.venue?.pricePerSlot || 0;
            return `Perfect. Total is ₹${amount * (state.players || 1)}. Ready to book?`;

        case "confirmation":
            return "You're all set! See you at the court. 🏸";

        default:
            return "";
    }
}
