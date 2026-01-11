/**
 * ============================================
 * ARENIA - AGENT LOOP
 * ============================================
 * 
 * 🎯 WHAT IS THE AGENT LOOP?
 * 
 * This is the BRAIN of the app! When a user types something,
 * this is what happens:
 * 
 *   USER TYPES → AGENT LOOP → UI UPDATES
 * 
 * The loop does 4 things:
 * 1. PARSE: Figure out what the user wants (intent)
 * 2. VALIDATE: Check if they're allowed to do that (policy)
 * 3. UPDATE: Change the app state (reducer)
 * 4. RESPOND: Send a message back to the user
 * 
 * ============================================
 * THE FLOW DIAGRAM
 * ============================================
 * 
 *   "book pickleball"
 *         ↓
 *   [1. PARSE INTENT]
 *   Intent: SEARCH_SPORT, sport: pickleball
 *         ↓
 *   [2. CHECK POLICY]
 *   "Is this allowed right now?" → YES
 *         ↓
 *   [3. UPDATE STATE]
 *   sport = "pickleball", step = "select_venue"
 *         ↓
 *   [4. SEND RESPONSE]
 *   "Here are some Pickleball courts near you."
 * 
 * ============================================
 */

import { parseIntent } from "./intent";
import { validateIntent } from "./policy";
import { agentReducer } from "./reducer";
import { getSystemResponse } from "./uiResolver";
import {
    AgentState,
    AgentAction,
    IntentResult,
    createMessage,
    Venue,
    SportType,
} from "./state";

// ============================================
// RESULT TYPE
// ============================================

/**
 * What the agent loop returns after processing input
 */
export interface AgentLoopResult {
    state: AgentState; // The new state after processing
    actions: AgentAction[]; // List of actions that were applied
    systemMessage?: string; // Optional message for the user
}

// ============================================
// MOCK DATA - Fake venues for demo
// ============================================

/**
 * 🎮 DEMO DATA
 * 
 * In a real app, this would come from a database or API.
 * For now, we just have some hardcoded venues.
 */
const MOCK_VENUES: Record<SportType, Venue[]> = {
    // Pickleball venues
    pickleball: [
        {
            id: "pb-1",
            name: "PickleZone Arena",
            address: "123 Sports Lane, Koramangala",
            sport: "pickleball",
            rating: 4.8,
            pricePerSlot: 400,
            images: ["https://images.unsplash.com/photo-1554068865-24cecd4e34b8"],
            amenities: ["Parking", "Washroom", "Lights", "Equipment Rental"],
            courtsAvailable: 4,
            distance: "1.2 km",
        },
        {
            id: "pb-2",
            name: "Smash Court",
            address: "45 HSR Layout, Sector 3",
            sport: "pickleball",
            rating: 4.5,
            pricePerSlot: 350,
            images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64"],
            amenities: ["Parking", "Washroom", "Cafeteria"],
            courtsAvailable: 2,
            distance: "2.5 km",
        },
        {
            id: "pb-3",
            name: "Rally Point",
            address: "78 Indiranagar, 100ft Road",
            sport: "pickleball",
            rating: 4.2,
            pricePerSlot: 300,
            images: ["https://images.unsplash.com/photo-1546519638-68e109498ffc"],
            amenities: ["Washroom", "Lights"],
            courtsAvailable: 3,
            distance: "3.8 km",
        },
    ],
    // Box Cricket venues
    box_cricket: [
        {
            id: "bc-1",
            name: "Box6 Cricket Arena",
            address: "Plot 12, Electronic City",
            sport: "box_cricket",
            rating: 4.7,
            pricePerSlot: 1200,
            images: ["https://images.unsplash.com/photo-1531415074968-036ba1b575da"],
            amenities: ["Parking", "Washroom", "Lights", "Locker Room"],
            courtsAvailable: 2,
            distance: "4.2 km",
        },
        {
            id: "bc-2",
            name: "Turf Masters",
            address: "88 Whitefield Main Road",
            sport: "box_cricket",
            rating: 4.4,
            pricePerSlot: 1000,
            images: ["https://images.unsplash.com/photo-1540747913346-19e32dc3e97e"],
            amenities: ["Parking", "Washroom", "Equipment"],
            courtsAvailable: 1,
            distance: "5.1 km",
        },
        {
            id: "bc-3",
            name: "Cricket Box Pro",
            address: "23 Marathahalli Bridge",
            sport: "box_cricket",
            rating: 4.6,
            pricePerSlot: 1100,
            images: ["https://images.unsplash.com/photo-1593766827228-8737b4534aa6"],
            amenities: ["Parking", "Washroom", "Lights", "Cafe"],
            courtsAvailable: 3,
            distance: "3.3 km",
        },
    ],
};

// ============================================
// MAIN AGENT LOOP FUNCTION
// ============================================

/**
 * THE BRAIN FUNCTION 🧠
 * 
 * Process user input and return the new state.
 * 
 * @param currentState - The current app state
 * @param userInput - What the user typed
 * @returns AgentLoopResult with new state and actions taken
 */
export async function agentLoop(
    currentState: AgentState,
    userInput: string
): Promise<AgentLoopResult> {
    // Keep track of all actions we take
    const actions: AgentAction[] = [];
    let state = currentState;

    // ========================================
    // Step 0: Add the user's message to chat
    // ========================================
    const userMessage = createMessage("user", userInput);
    actions.push({ type: "ADD_MESSAGE", payload: userMessage });
    state = agentReducer(state, { type: "ADD_MESSAGE", payload: userMessage });

    // Show loading indicator
    actions.push({ type: "SET_PROCESSING", payload: true });
    state = agentReducer(state, { type: "SET_PROCESSING", payload: true });

    try {
        // ========================================
        // Step 1: PARSE - Figure out what they want
        // ========================================
        const intent = await parseIntent(userInput);
        console.log("[AgentLoop] Parsed intent:", intent);

        // ========================================
        // Step 2: VALIDATE - Check if it's allowed
        // ========================================
        const policy = validateIntent(state, intent);
        console.log("[AgentLoop] Policy result:", policy);

        // If policy says NO, send an error message
        if (!policy.allowed) {
            const errorMessage = createMessage("system", policy.message || "I couldn't do that right now.");
            actions.push({ type: "ADD_MESSAGE", payload: errorMessage });
            state = agentReducer(state, { type: "ADD_MESSAGE", payload: errorMessage });

            // Stop loading and return early
            actions.push({ type: "SET_PROCESSING", payload: false });
            state = agentReducer(state, { type: "SET_PROCESSING", payload: false });
            return { state, actions };
        }

        // ========================================
        // Step 3: UPDATE - Apply the changes
        // ========================================
        const prevStep = state.step;
        state = applyIntent(state, intent, actions);

        // ========================================
        // Step 4: RESPOND - Send system message
        // ========================================
        if (state.step !== prevStep) {
            // If we moved to a new step, generate a response
            const response = getSystemResponse(prevStep, state.step, state);
            if (response) {
                const systemMessage = createMessage("system", response);
                actions.push({ type: "ADD_MESSAGE", payload: systemMessage });
                state = agentReducer(state, { type: "ADD_MESSAGE", payload: systemMessage });
            }
        }
    } catch (error) {
        // Something went wrong - show error message
        console.error("[AgentLoop] Error:", error);
        const errorMessage = createMessage("system", "Something went wrong. Try again?");
        actions.push({ type: "ADD_MESSAGE", payload: errorMessage });
        state = agentReducer(state, { type: "ADD_MESSAGE", payload: errorMessage });
    }

    // ========================================
    // Done processing
    // ========================================
    actions.push({ type: "SET_PROCESSING", payload: false });
    state = agentReducer(state, { type: "SET_PROCESSING", payload: false });

    return { state, actions };
}

// ============================================
// APPLY INTENT - Make the changes happen
// ============================================

/**
 * Take an intent and update the state accordingly
 * 
 * This is where we actually DO the thing the user asked for.
 * 
 * @param state - Current state
 * @param intent - What the user wants
 * @param actions - Array to track actions (modified in place)
 * @returns New state after changes
 */
function applyIntent(
    state: AgentState,
    intent: IntentResult,
    actions: AgentAction[]
): AgentState {
    switch (intent.intent) {
        // ========================================
        // User wants to search for a sport
        // ========================================
        case "SEARCH_SPORT": {
            // Get the sport from the intent payload
            const sport = intent.payload.sport as SportType;

            // Update state with the sport
            actions.push({ type: "SET_SPORT", payload: { sport } });
            state = agentReducer(state, { type: "SET_SPORT", payload: { sport } });

            // Load venues for this sport (from mock data)
            const venues = MOCK_VENUES[sport] || [];
            actions.push({ type: "SET_VENUES", payload: { venues } });
            state = agentReducer(state, { type: "SET_VENUES", payload: { venues } });
            break;
        }

        // ========================================
        // User picks a venue
        // ========================================
        case "SELECT_VENUE": {
            // Get which venue they picked (by number)
            const venueIndex = intent.payload.venueIndex as number;

            // Make sure that venue exists
            if (state.venues && state.venues[venueIndex]) {
                const venue = state.venues[venueIndex];
                actions.push({ type: "SELECT_VENUE", payload: { venue } });
                state = agentReducer(state, { type: "SELECT_VENUE", payload: { venue } });
            }
            break;
        }

        // ========================================
        // User picks a time slot
        // ========================================
        case "SELECT_TIME": {
            const start = (intent.payload.start as string) || "14:00";
            const end = (intent.payload.end as string) || "15:00";

            // Check if they used a slot number (like "slot 1")
            const slotIndex = intent.payload.slotIndex as number;
            if (typeof slotIndex === "number") {
                // Calculate time from slot number (slots start at 9 AM)
                const baseHour = 9 + slotIndex;
                const startTime = `${baseHour.toString().padStart(2, "0")}:00`;
                const endTime = `${(baseHour + 1).toString().padStart(2, "0")}:00`;
                actions.push({ type: "SET_TIME", payload: { start: startTime, end: endTime } });
                state = agentReducer(state, { type: "SET_TIME", payload: { start: startTime, end: endTime } });
            } else {
                // Use the times directly
                actions.push({ type: "SET_TIME", payload: { start, end } });
                state = agentReducer(state, { type: "SET_TIME", payload: { start, end } });
            }

            // Auto-set today's date if not already set
            if (!state.date) {
                const today = new Date().toISOString().split("T")[0];
                actions.push({ type: "SET_DATE", payload: { date: today } });
                state = agentReducer(state, { type: "SET_DATE", payload: { date: today } });
            }
            break;
        }

        // ========================================
        // User says how many players
        // ========================================
        case "SELECT_PLAYERS": {
            const players = intent.payload.players as number;
            actions.push({ type: "SET_PLAYERS", payload: { players } });
            state = agentReducer(state, { type: "SET_PLAYERS", payload: { players } });
            break;
        }

        // ========================================
        // User wants to pay and confirm
        // ========================================
        case "CONFIRM_PAYMENT": {
            // Start the payment
            actions.push({ type: "START_PAYMENT" });
            state = agentReducer(state, { type: "START_PAYMENT" });

            // For demo: immediately succeed
            // In a real app, this would wait for actual payment processing
            actions.push({ type: "PAYMENT_SUCCESS" });
            state = agentReducer(state, { type: "PAYMENT_SUCCESS" });
            break;
        }

        // ========================================
        // User wants to start over
        // ========================================
        case "RESET_FLOW": {
            actions.push({ type: "RESET" });
            state = agentReducer(state, { type: "RESET" });
            break;
        }

        default:
            // Unknown intent - do nothing
            break;
    }

    return state;
}
