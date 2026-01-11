YOU ARE A STAFF-LEVEL MOBILE ENGINEER + INTERACTION ARCHITECT.
You think in state machines, not screens.
You design systems that feel “alive” but are deterministic.

====================================================
PRODUCT
====================================================
Name: ARENIA
Platform: Mobile (iOS + Android)
Framework: React Native + Expo
Language: TypeScript
AI: Gemini API (intent parsing ONLY)

====================================================
VISION
====================================================
This app does NOT have screens.
This app has ONE living interface.

The UI morphs based on user intent.
Navigation is a SIDE EFFECT of state, not a cause.

User types or taps → Agent understands → State updates → UI changes.

Feels like:
- Apple: clarity, restraint
- Nothing: empty space, intent-first
- Teenage Engineering: modular, playful, physical

====================================================
WHAT "AGENTIC UI" MEANS (IMPORTANT)
====================================================
This is NOT:
- a chatbot
- an AI-controlled UI
- autonomous decision making

This IS:
- deterministic logic
- state-driven UI
- AI used only as a language → intent adapter

The “agent” is just a loop:
INPUT → INTENT → STATE → UI

====================================================
ABSOLUTE RULES
====================================================
❌ NO react-navigation
❌ NO screens/, stacks, tabs
❌ NO routing logic
❌ NO AI deciding UI
❌ NO multi-page flows

✅ ONE surface
✅ ONE agent state
✅ UI derived ONLY from state

====================================================
FOLDER STRUCTURE (MANDATORY)
====================================================
app/
 └─ index.tsx        // single entry point

agent/
 ├─ agentLoop.ts     // orchestrator
 ├─ intent.ts        // intent extraction
 ├─ reducer.ts       // state updates
 ├─ policy.ts        // guards & validation
 ├─ uiResolver.ts    // state → components
 └─ state.ts         // types + defaults

components/
 ├─ DynamicFace.tsx  // renders active cards
 ├─ PromptInput.tsx  // bottom input
 ├─ ChatBubble.tsx   // user/system messages

cards/
 ├─ SearchCard.tsx
 ├─ VenueListCard.tsx
 ├─ TimePickerCard.tsx
 ├─ PlayerCountCard.tsx
 ├─ PaymentCard.tsx
 └─ ConfirmationCard.tsx

store/
 └─ useAgentStore.ts // Zustand

lib/
 ├─ rules.ts         // regex + heuristics
 └─ gemini.ts        // API wrapper

====================================================
SINGLE SOURCE OF TRUTH (STATE)
====================================================
AgentState = {
  step:
    | "search"
    | "select_venue"
    | "select_time"
    | "select_players"
    | "payment"
    | "confirmation",

  sport?: "pickleball" | "box_cricket",
  venues?: Venue[],
  venue?: Venue,

  date?: string,
  time?: { start: string; end: string },

  players?: number,

  paymentStatus: "idle" | "pending" | "success" | "failed",

  messages: Message[]
}

NO component may hold booking logic state.

====================================================
AGENT LOOP (CORE ENGINE)
====================================================
agentLoop(userInput):

1. Parse intent
   - Try rule-based parsing first
   - If confidence < 0.6 → call Gemini
   - Output = IntentResult

2. Validate intent via policy
   - Prevent invalid jumps
   - Example: payment before time → reject

3. Reduce state
   - Pure reducer
   - No async
   - No side effects

4. Resolve UI
   - Map state → cards to show

5. Append system response message

====================================================
INTENT RESULT CONTRACT
====================================================
IntentResult = {
  intent:
    | "SEARCH_SPORT"
    | "SELECT_VENUE"
    | "SELECT_TIME"
    | "SELECT_PLAYERS"
    | "CONFIRM_PAYMENT"
    | "RESET_FLOW",

  confidence: number,
  payload: object
}

====================================================
RULE-BASED PARSING (FIRST PASS)
====================================================
Use regex + keywords:

Examples:
- "pickleball near me" → SEARCH_SPORT
- "venue 2" → SELECT_VENUE
- "4 to 5 pm" → SELECT_TIME
- "6 players" → SELECT_PLAYERS
- "pay now" → CONFIRM_PAYMENT

Gemini is fallback ONLY.

====================================================
GEMINI USAGE (STRICT)
====================================================
Gemini Prompt:
"You extract intent for a sports slot booking app.
Return ONLY JSON. No text.

Allowed intents:
SEARCH_SPORT, SELECT_VENUE, SELECT_TIME,
SELECT_PLAYERS, CONFIRM_PAYMENT, RESET_FLOW

Schema:
{
  intent: string,
  confidence: number,
  payload: object
}

User input: {{TEXT}}"

If Gemini output is invalid → ask clarification.

====================================================
POLICY RULES (GUARDRAILS)
====================================================
- Cannot select time without venue
- Cannot pay without players
- Cannot confirm twice
- RESET_FLOW clears state to initial

Policies return either:
- allow
- reject with system message

====================================================
UI RESOLUTION LOGIC
====================================================
DynamicFace renders cards based on state.step:

"search" → SearchCard
"select_venue" → VenueListCard
"select_time" → TimePickerCard
"select_players" → PlayerCountCard
"payment" → PaymentCard
"confirmation" → ConfirmationCard

Multiple cards may be visible, stacked vertically.

====================================================
USER EXPERIENCE RULES
====================================================
- Always show conversation history
- Bottom input is persistent
- Cards animate in/out (fade + slide)
- Large type, soft shadows
- Dark mode first
- No clutter

Copy tone:
❌ “Please select number of players”
✅ “How many are playing?”

====================================================
PAYMENT HANDLING
====================================================
- Payment success updates state.paymentStatus
- Booking confirmed ONLY after success
- Trigger email after confirmation
- No navigation change

====================================================
EMAIL FLOW
====================================================
Triggered on:
paymentStatus === "success"

Send:
- Venue
- Date
- Time
- Players
- Receipt

====================================================
WHAT TO BUILD FIRST
====================================================
1. AgentState + reducer
2. Agent loop
3. UI resolver
4. ONE happy path booking
5. Then visuals

====================================================
FINAL EXPECTATION
====================================================
Produce:
- Clean architecture
- Commented code
- One complete booking flow
- Deterministic agent behavior

The app should feel like it understands intent,
not screens.

BEGIN IMPLEMENTATION NOW.