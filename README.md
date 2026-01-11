# 🏟️ Arenia - Sports Slot Booking App

A React Native (Expo) app for booking sports venues like Pickleball courts and Box Cricket turfs.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the dev server
npx expo start

# Scan the QR code with Expo Go app on your phone
```

## 📁 Project Structure

```
Arenia/
├── app/
│   └── index.tsx        # Main screen - the one UI that morphs
├── agent/               # The "brain" of the app
│   ├── state.ts         # All the app data (what we store)
│   ├── reducer.ts       # How state changes (action handlers)
│   ├── agentLoop.ts     # Main logic: input → intent → response
│   ├── intent.ts        # Figure out what user wants
│   ├── policy.ts        # Rules for what's allowed when
│   └── uiResolver.ts    # Decide which card to show
├── cards/               # Different UI cards
│   ├── SearchCard.tsx   # Search for sports
│   ├── VenueListCard.tsx
│   ├── TimePickerCard.tsx
│   ├── PlayerCountCard.tsx
│   ├── PaymentCard.tsx
│   └── ConfirmationCard.tsx
├── components/          # Reusable UI pieces
│   ├── ChatBubble.tsx
│   ├── DynamicFace.tsx  # The morphing UI container
│   └── PromptInput.tsx
├── lib/                 # Utilities
│   ├── rules.ts         # Regex-based intent parsing
│   └── gemini.ts        # AI fallback for complex inputs
└── store/
    └── useAgentStore.ts # Zustand state management
```

## 🧠 How It Works

```
User types: "book pickleball"
           ↓
    [1] PARSE INTENT
        → "SEARCH_SPORT", sport: "pickleball"
           ↓
    [2] CHECK POLICY  
        → Is this allowed? YES
           ↓
    [3] UPDATE STATE
        → sport = "pickleball", step = "select_venue"
           ↓
    [4] RENDER UI
        → Show VenueListCard
```

## 🎯 Key Concepts

### State (state.ts)
All app data lives in ONE place. Components read from here.

### Reducer (reducer.ts)  
A function that takes (current state + action) and returns NEW state.

### Intent (intent.ts)
Figures out what the user WANTS from their message.

### Policy (policy.ts)
Rules that prevent invalid actions (can't pay before picking venue).

### Zustand Store (useAgentStore.ts)
Makes state accessible anywhere. Like React Context but simpler.

## 🔧 Modifying the App

### Add a new sport
1. Add to `SportType` in `state.ts`
2. Add venues in `MOCK_VENUES` in `agentLoop.ts`  
3. Add patterns in `SPORT_PATTERNS` in `lib/rules.ts`

### Change the booking flow
1. Modify `AgentStep` in `state.ts`
2. Update reducer cases in `reducer.ts`
3. Update card mapping in `uiResolver.ts`

### Add new UI cards
1. Create card component in `cards/`
2. Add to `CardType` in `uiResolver.ts`
3. Add to switch in `DynamicFace.tsx`

## 📚 Learning Resources

- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [TypeScript Basics](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)
- [Zustand Tutorial](https://github.com/pmndrs/zustand)

## ⚠️ Notes

- The Gemini API key in `lib/gemini.ts` should be in an environment variable
- Mock venue data is hardcoded - replace with real API in production
- Payment is simulated - integrate real payment gateway for production
