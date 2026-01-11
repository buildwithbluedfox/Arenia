/**
 * SearchCard Component
 * 
 * Initial card for sport selection.
 * Shows Pickleball and Box Cricket options.
 */

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Animated, {
    FadeIn,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useAgentStore } from "../store/useAgentStore";
import { SportType } from "../agent/state";

// ============================================
// SPORT OPTIONS
// ============================================

interface SportOption {
    id: SportType;
    name: string;
    icon: keyof typeof Ionicons.glyphMap;
    description: string;
    color: string;
}

const SPORTS: SportOption[] = [
    {
        id: "pickleball",
        name: "Pickleball",
        icon: "tennisball",
        description: "Fast-paced paddle sport",
        color: "#00FF87",
    },
    {
        id: "box_cricket",
        name: "Box Cricket",
        icon: "baseball",
        description: "Indoor turf cricket",
        color: "#FF6B6B",
    },
];

// ============================================
// COMPONENT
// ============================================

export function SearchCard() {
    const processInput = useAgentStore((store) => store.processInput);

    const handleSelectSport = (sport: SportType) => {
        processInput(sport === "pickleball" ? "pickleball" : "box cricket");
    };

    return (
        <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
            <Text style={styles.title}>What do you want to play?</Text>

            <View style={styles.optionsContainer}>
                {SPORTS.map((sport, index) => (
                    <SportButton
                        key={sport.id}
                        sport={sport}
                        onPress={() => handleSelectSport(sport.id)}
                        delay={index * 100}
                    />
                ))}
            </View>
        </Animated.View>
    );
}

// ============================================
// SPORT BUTTON
// ============================================

interface SportButtonProps {
    sport: SportOption;
    onPress: () => void;
    delay: number;
}

function SportButton({ sport, onPress, delay }: SportButtonProps) {
    const scale = useSharedValue(1);

    const handlePressIn = () => {
        scale.value = withSpring(0.95);
    };

    const handlePressOut = () => {
        scale.value = withSpring(1);
    };

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View
            entering={FadeIn.duration(400).delay(delay)}
            style={animatedStyle}
        >
            <TouchableOpacity
                style={styles.sportButton}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={0.9}
            >
                <View style={[styles.iconContainer, { backgroundColor: sport.color + "20" }]}>
                    <Ionicons name={sport.icon} size={32} color={sport.color} />
                </View>
                <View style={styles.sportInfo}>
                    <Text style={styles.sportName}>{sport.name}</Text>
                    <Text style={styles.sportDescription}>{sport.description}</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#444444" />
            </TouchableOpacity>
        </Animated.View>
    );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#1A1A1A",
        borderRadius: 24,
        padding: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#FFFFFF",
        marginBottom: 24,
    },
    optionsContainer: {
        gap: 12,
    },
    sportButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#252525",
        borderRadius: 16,
        padding: 16,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
    },
    sportInfo: {
        flex: 1,
        marginLeft: 16,
    },
    sportName: {
        fontSize: 18,
        fontWeight: "600",
        color: "#FFFFFF",
    },
    sportDescription: {
        fontSize: 14,
        color: "#888888",
        marginTop: 4,
    },
});
