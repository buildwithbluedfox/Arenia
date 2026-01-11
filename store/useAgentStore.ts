/**
 * ============================================
 * ARENIA - AGENT STORE (Zustand)
 * ============================================
 * 
 * 🎯 WHAT IS ZUSTAND?
 * 
 * Zustand (German for "state") is a simple way to share data
 * between React components. Instead of passing props down through
 * many layers, any component can access the store directly.
 * 
 * Think of it like a global variable, but smarter - when the data
 * changes, React automatically re-renders the components using it.
 * 
 * ============================================
 * HOW IT WORKS
 * ============================================
 * 
 * 1. We create a store with `create<StoreType>((set, get) => ({ ... }))`
 * 2. Components use `useAgentStore(store => store.something)` to read data
 * 3. When data changes via `set()`, components re-render automatically
 * 
 * ============================================
 * EXAMPLE USAGE IN A COMPONENT
 * ============================================
 * 
 *   // Get the current sport from the store
 *   const sport = useAgentStore(store => store.state.sport);
 *   
 *   // Get the function to process user input
 *   const processInput = useAgentStore(store => store.processInput);
 *   
 *   // Now use them!
 *   if (sport === "pickleball") { ... }
 *   await processInput("book pickleball");
 * 
 * ============================================
 */

import { create } from "zustand";
import {
    AgentState,
    AgentAction,
    createMessage,
    initialAgentState,
} from "../agent/state";
import { agentReducer } from "../agent/reducer";
import { agentLoop } from "../agent/agentLoop";

// ============================================
// STORE INTERFACE - What's in the store?
// ============================================

/**
 * AgentStore = The complete interface for our Zustand store
 * 
 * It contains:
 * 1. state - All the app data (from state.ts)
 * 2. Functions to modify that state
 */
interface AgentStore {
    // The actual data
    state: AgentState;

    // Functions to change the data
    dispatch: (action: AgentAction) => void; // Low-level: send any action
    processInput: (input: string) => Promise<void>; // Main one: handle user message
    addMessage: (type: "user" | "system", content: string) => void; // Add chat message
    reset: () => void; // Start over completely

    // For testing/demo purposes
    simulatePaymentSuccess: () => void;
    simulatePaymentFailure: () => void;
}

// ============================================
// CREATE THE STORE
// ============================================

/**
 * useAgentStore = The hook to access the store
 * 
 * `create` takes a function that returns the store object.
 * The function receives `set` and `get`:
 * - set: Update the store data
 * - get: Read current store data
 */
export const useAgentStore = create<AgentStore>((set, get) => ({
    // ========================================
    // Initial state - how the store starts
    // ========================================
    state: initialAgentState,

    // ========================================
    // dispatch - Send an action to the reducer
    // ========================================
    /**
     * Low-level function to send any action directly to the reducer.
     * Most of the time you'll use processInput instead.
     */
    dispatch: (action: AgentAction) => {
        set((store) => ({
            state: agentReducer(store.state, action),
        }));
    },

    // ========================================
    // processInput - THE MAIN FUNCTION
    // ========================================
    /**
     * Process what the user typed
     * 
     * This is the main function! When user types something:
     * 1. Send it to the agentLoop
     * 2. agentLoop figures out what they want
     * 3. Updates the state automatically
     * 
     * @param input - What the user typed
     */
    processInput: async (input: string) => {
        const currentState = get().state;

        // Run the agent loop (this does all the smart stuff)
        const result = await agentLoop(currentState, input);

        // Update the store with the new state
        set({ state: result.state });
    },

    // ========================================
    // addMessage - Add a chat bubble
    // ========================================
    /**
     * Add a message to the chat
     * 
     * @param type - "user" or "system"
     * @param content - The message text
     */
    addMessage: (type: "user" | "system", content: string) => {
        const message = createMessage(type, content);
        set((store) => ({
            state: agentReducer(store.state, { type: "ADD_MESSAGE", payload: message }),
        }));
    },

    // ========================================
    // reset - Start over
    // ========================================
    /**
     * Reset the booking flow to the beginning
     */
    reset: () => {
        set((store) => ({
            state: agentReducer(store.state, { type: "RESET" }),
        }));
    },

    // ========================================
    // Demo functions for testing
    // ========================================

    /**
     * Pretend the payment succeeded (for demos)
     */
    simulatePaymentSuccess: () => {
        const { dispatch, addMessage } = get();
        dispatch({ type: "PAYMENT_SUCCESS" });
        addMessage("system", "Payment successful! Your slot is booked. 🎉");
    },

    /**
     * Pretend the payment failed (for demos)
     */
    simulatePaymentFailure: () => {
        const { dispatch, addMessage } = get();
        dispatch({ type: "PAYMENT_FAILED" });
        addMessage("system", "Payment failed. Please try again.");
    },
}));

// ============================================
// SELECTOR FUNCTIONS (shortcuts)
// ============================================
/**
 * These are shortcuts to access specific parts of the state
 * 
 * Instead of: useAgentStore(store => store.state.step)
 * You can do:  useAgentStore(selectStep)
 */

export const selectStep = (store: AgentStore) => store.state.step;
export const selectMessages = (store: AgentStore) => store.state.messages;
export const selectVenue = (store: AgentStore) => store.state.venue;
export const selectVenues = (store: AgentStore) => store.state.venues;
export const selectSport = (store: AgentStore) => store.state.sport;
export const selectTime = (store: AgentStore) => store.state.time;
export const selectPlayers = (store: AgentStore) => store.state.players;
export const selectPaymentStatus = (store: AgentStore) => store.state.paymentStatus;
export const selectIsProcessing = (store: AgentStore) => store.state.isProcessing;
