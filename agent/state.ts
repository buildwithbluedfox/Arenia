/**
 * ============================================
 * ARENIA - AGENT STATE
 * ============================================
 * 
 * 🎯 WHAT IS THIS FILE?
 * This is the "brain" of the app. It defines:
 * 1. What data the app stores (the "state")
 * 2. What actions can change that data
 * 3. Helper functions to work with the data
 * 
 * Think of it like a form that tracks:
 * - What sport the user wants to play
 * - Which venue they picked
 * - What time slot they want
 * - How many players
 * - Whether they've paid
 * 
 * ============================================
 * TYPESCRIPT BASICS FOR BEGINNERS
 * ============================================
 * 
 * In this file you'll see things like:
 * - `type X = "a" | "b"` → X can ONLY be "a" or "b", nothing else
 * - `interface Y { ... }` → Y is an object shape with specific properties
 * - `X?` → The ? means this property is optional (can be missing)
 * - `Record<A, B>` → An object where keys are type A and values are type B
 */

// ============================================
// STEP TYPES - The booking journey stages
// ============================================

/**
 * AgentStep = Which screen/stage the user is on
 * 
 * The booking flow goes like this:
 * search → select_venue → select_time → select_players → payment → confirmation
 *   🔍        📍             🕐             👥             💳         ✅
 */
export type AgentStep =
  | "search" // User is searching for a sport
  | "select_venue" // User is picking a venue
  | "select_time" // User is choosing a time slot
  | "select_players" // User is saying how many people
  | "payment" // User is paying
  | "confirmation"; // Booking is done!

// ============================================
// SPORT TYPES - What sports are available
// ============================================

/**
 * SportType = The sports users can book
 * We only support pickleball and box cricket right now
 */
export type SportType = "pickleball" | "box_cricket";

// ============================================
// PAYMENT STATUS - Is the payment done?
// ============================================

/**
 * PaymentStatus = What's happening with payment
 * - idle = Haven't started paying yet
 * - pending = Payment in progress...
 * - success = Money went through! 🎉
 * - failed = Something went wrong 😢
 */
export type PaymentStatus = "idle" | "pending" | "success" | "failed";

// ============================================
// VENUE - A place to play sports
// ============================================

/**
 * Venue = Information about a sports venue
 * 
 * This is all the info we show for each venue option
 */
export interface Venue {
  id: string; // Unique identifier (like "pb-1")
  name: string; // Venue name (like "PickleZone Arena")
  address: string; // Street address
  sport: SportType; // What sport is played here
  rating: number; // Star rating (like 4.5)
  pricePerSlot: number; // Price in rupees (like 400)
  images: string[]; // Photo URLs
  amenities: string[]; // Features like "Parking", "Washroom"
  courtsAvailable: number; // How many courts exist
  distance?: string; // How far away (optional, like "1.2 km")
}

// ============================================
// TIME SLOT - A bookable time window
// ============================================

/**
 * TimeSlot = A time range that can be booked
 */
export interface TimeSlot {
  start: string; // Start time like "14:00" (2 PM)
  end: string; // End time like "15:00" (3 PM)
  available: boolean; // Is this slot free to book?
}

// ============================================
// MESSAGE - Chat conversation item
// ============================================

/**
 * Message = A single chat bubble
 * 
 * The app works like a chat - user types, system responds
 */
export interface Message {
  id: string; // Unique ID for React keys
  type: "user" | "system"; // Who sent it?
  content: string; // The actual message text
  timestamp: number; // When it was sent (milliseconds)
}

// ============================================
// BOOKING DETAILS - Summary of what's booked
// ============================================

/**
 * BookingDetails = All the info needed for a booking
 * (Currently not used much, but useful for summary cards)
 */
export interface BookingDetails {
  venue?: Venue;
  sport?: SportType;
  date?: string;
  time?: { start: string; end: string };
  players?: number;
  totalAmount?: number;
}

// ============================================
// THE MAIN STATE - Everything the app knows
// ============================================

/**
 * AgentState = THE BIG ONE - All app data lives here
 * 
 * This is the "single source of truth" - if you want to know
 * what's happening in the app, look at this state.
 * 
 * NO component should store booking data separately - 
 * everything goes through this state.
 */
export interface AgentState {
  // Where in the booking flow are we?
  step: AgentStep;

  // Booking data (filled in as user progresses)
  sport?: SportType; // What sport? (undefined = not chosen yet)
  venues?: Venue[]; // List of venues to show
  venue?: Venue; // Selected venue
  date?: string; // Selected date like "2024-01-15"
  time?: { start: string; end: string }; // Selected time slot
  players?: number; // Number of players

  // Payment tracking
  paymentStatus: PaymentStatus;

  // Chat history
  messages: Message[];

  // UI state
  isProcessing: boolean; // Is the app thinking? (shows loading)

  // Error handling
  error?: string; // Error message to show user
}

// ============================================
// INITIAL STATE - How the app starts
// ============================================

/**
 * This is what the state looks like when you first open the app
 */
export const initialAgentState: AgentState = {
  step: "search", // Start at search
  paymentStatus: "idle", // Haven't paid
  messages: [
    // The first message the user sees
    {
      id: "welcome",
      type: "system",
      content: "Hey! What do you want to play today?",
      timestamp: Date.now(),
    },
  ],
  isProcessing: false, // Not loading
};

// ============================================
// INTENT TYPES - What does the user WANT to do?
// ============================================

/**
 * IntentType = The "intention" behind user's message
 * 
 * When user types "I want to play pickleball", we figure out
 * their INTENT is "SEARCH_SPORT" with sport="pickleball"
 */
export type IntentType =
  | "SEARCH_SPORT" // User wants to find venues for a sport
  | "SELECT_VENUE" // User wants to pick a specific venue
  | "SELECT_TIME" // User wants to choose a time slot
  | "SELECT_PLAYERS" // User is telling us how many people
  | "CONFIRM_PAYMENT" // User wants to pay and confirm
  | "RESET_FLOW" // User wants to start over
  | "UNKNOWN"; // We don't understand what they want

/**
 * IntentResult = The parsed intent with extra info
 */
export interface IntentResult {
  intent: IntentType; // What action?
  confidence: number; // How sure are we? (0.0 to 1.0)
  payload: Record<string, unknown>; // Extra data (like which sport)
}

// ============================================
// ACTION TYPES - What changes can happen?
// ============================================

/**
 * AgentAction = Something that changes the state
 * 
 * 🎯 WHAT IS AN ACTION?
 * An action is like a command that says "do this thing to the state"
 * 
 * Example: { type: "SET_SPORT", payload: { sport: "pickleball" } }
 * This tells the reducer: "Set the sport to pickleball"
 * 
 * The reducer file (reducer.ts) looks at these actions and
 * updates the state accordingly.
 */
export type AgentAction =
  | { type: "SET_SPORT"; payload: { sport: SportType } }
  | { type: "SET_VENUES"; payload: { venues: Venue[] } }
  | { type: "SELECT_VENUE"; payload: { venue: Venue } }
  | { type: "SET_DATE"; payload: { date: string } }
  | { type: "SET_TIME"; payload: { start: string; end: string } }
  | { type: "SET_PLAYERS"; payload: { players: number } }
  | { type: "START_PAYMENT" }
  | { type: "PAYMENT_SUCCESS" }
  | { type: "PAYMENT_FAILED" }
  | { type: "ADD_MESSAGE"; payload: Message }
  | { type: "SET_PROCESSING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | undefined }
  | { type: "RESET" };

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Create a new message object
 * 
 * @param type - "user" or "system"
 * @param content - The message text
 * @returns A complete Message object with ID and timestamp
 * 
 * Example:
 *   createMessage("system", "Welcome!")
 *   → { id: "system-123456", type: "system", content: "Welcome!", timestamp: 123456 }
 */
export function createMessage(
  type: "user" | "system",
  content: string
): Message {
  return {
    // Create unique ID using timestamp + random string
    id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    content,
    timestamp: Date.now(),
  };
}

/**
 * Get the step number (for comparing progress)
 * 
 * @param step - The step name
 * @returns A number (0-5) representing position in the flow
 * 
 * Example:
 *   getStepNumber("search") → 0
 *   getStepNumber("payment") → 4
 */
export function getStepNumber(step: AgentStep): number {
  const steps: AgentStep[] = [
    "search", // 0
    "select_venue", // 1
    "select_time", // 2
    "select_players", // 3
    "payment", // 4
    "confirmation", // 5
  ];
  return steps.indexOf(step);
}
