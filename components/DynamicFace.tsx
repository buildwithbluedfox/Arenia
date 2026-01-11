/**
 * DynamicFace Component
 * 
 * The "face" of the app - renders the appropriate card based on state.
 * This is the core UI surface that morphs based on intent.
 */

import React from "react";
import { View, StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInUp, SlideOutDown } from "react-native-reanimated";
import { useAgentStore } from "../store/useAgentStore";
import { resolveUI } from "../agent/uiResolver";

// Cards
import { SearchCard } from "../cards/SearchCard";
import { VenueListCard } from "../cards/VenueListCard";
import { TimePickerCard } from "../cards/TimePickerCard";
import { PlayerCountCard } from "../cards/PlayerCountCard";
import { PaymentCard } from "../cards/PaymentCard";
import { ConfirmationCard } from "../cards/ConfirmationCard";

// ============================================
// CARD RENDERER
// ============================================

function renderCard(type: string): React.ReactNode {
    switch (type) {
        case "search":
            return <SearchCard />;
        case "venue_list":
            return <VenueListCard />;
        case "time_picker":
            return <TimePickerCard />;
        case "player_count":
            return <PlayerCountCard />;
        case "payment":
            return <PaymentCard />;
        case "confirmation":
            return <ConfirmationCard />;
        default:
            return null;
    }
}

// ============================================
// COMPONENT
// ============================================

export function DynamicFace() {
    const state = useAgentStore((store) => store.state);
    const cards = resolveUI(state);

    return (
        <View style={styles.container}>
            {cards.map((card, index) => (
                <Animated.View
                    key={`${card.type}-${index}`}
                    entering={SlideInUp.duration(400).delay(index * 100)}
                    exiting={SlideOutDown.duration(300)}
                    style={styles.cardWrapper}
                >
                    {renderCard(card.type)}
                </Animated.View>
            ))}
        </View>
    );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    cardWrapper: {
        marginBottom: 12,
    },
});
