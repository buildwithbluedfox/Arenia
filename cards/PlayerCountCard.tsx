/**
 * PlayerCountCard Component
 * 
 * Player count selection.
 * Quick buttons and manual input.
 */

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Animated, {
    FadeIn,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useAgentStore } from "../store/useAgentStore";

// ============================================
// QUICK OPTIONS
// ============================================

const QUICK_OPTIONS = [2, 4, 6, 8, 10, 12];

// ============================================
// COMPONENT
// ============================================

export function PlayerCountCard() {
    const venue = useAgentStore((store) => store.state.venue);
    const time = useAgentStore((store) => store.state.time);
    const processInput = useAgentStore((store) => store.processInput);

    const [count, setCount] = useState(4);

    const handleQuickSelect = (value: number) => {
        setCount(value);
    };

    const handleIncrement = () => {
        setCount((prev) => Math.min(prev + 1, 30));
    };

    const handleDecrement = () => {
        setCount((prev) => Math.max(prev - 1, 1));
    };

    const handleConfirm = () => {
        processInput(`${count} players`);
    };

    return (
        <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
            <Text style={styles.title}>How many are playing?</Text>

            {/* Summary */}
            <View style={styles.summaryRow}>
                <Ionicons name="location" size={16} color="#888888" />
                <Text style={styles.summaryText}>{venue?.name}</Text>
                <Text style={styles.summaryDot}>•</Text>
                <Ionicons name="time" size={16} color="#888888" />
                <Text style={styles.summaryText}>{time?.start} - {time?.end}</Text>
            </View>

            {/* Player Counter */}
            <View style={styles.counterContainer}>
                <TouchableOpacity
                    style={styles.counterButton}
                    onPress={handleDecrement}
                    disabled={count <= 1}
                >
                    <Ionicons
                        name="remove"
                        size={28}
                        color={count <= 1 ? "#333333" : "#FFFFFF"}
                    />
                </TouchableOpacity>

                <Animated.View style={styles.countDisplay}>
                    <Text style={styles.countNumber}>{count}</Text>
                    <Text style={styles.countLabel}>players</Text>
                </Animated.View>

                <TouchableOpacity
                    style={styles.counterButton}
                    onPress={handleIncrement}
                    disabled={count >= 30}
                >
                    <Ionicons
                        name="add"
                        size={28}
                        color={count >= 30 ? "#333333" : "#FFFFFF"}
                    />
                </TouchableOpacity>
            </View>

            {/* Quick Options */}
            <View style={styles.quickOptions}>
                {QUICK_OPTIONS.map((option, index) => (
                    <Animated.View
                        key={option}
                        entering={FadeInUp.duration(300).delay(index * 50)}
                    >
                        <TouchableOpacity
                            style={[
                                styles.quickButton,
                                count === option && styles.quickButtonActive,
                            ]}
                            onPress={() => handleQuickSelect(option)}
                        >
                            <Text style={[
                                styles.quickText,
                                count === option && styles.quickTextActive,
                            ]}>
                                {option}
                            </Text>
                        </TouchableOpacity>
                    </Animated.View>
                ))}
            </View>

            {/* Confirm Button */}
            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
                <Text style={styles.confirmText}>Continue</Text>
                <Ionicons name="arrow-forward" size={20} color="#0A0A0A" />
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
        fontSize: 22,
        fontWeight: "700",
        color: "#FFFFFF",
        textAlign: "center",
    },
    summaryRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 12,
        marginBottom: 32,
        flexWrap: "wrap",
        gap: 6,
    },
    summaryText: {
        fontSize: 14,
        color: "#888888",
    },
    summaryDot: {
        color: "#444444",
        marginHorizontal: 4,
    },
    counterContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 32,
    },
    counterButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#252525",
        justifyContent: "center",
        alignItems: "center",
    },
    countDisplay: {
        alignItems: "center",
        marginHorizontal: 40,
    },
    countNumber: {
        fontSize: 64,
        fontWeight: "700",
        color: "#00FF87",
    },
    countLabel: {
        fontSize: 14,
        color: "#888888",
        marginTop: -8,
    },
    quickOptions: {
        flexDirection: "row",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 10,
        marginBottom: 24,
    },
    quickButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: "#252525",
        justifyContent: "center",
        alignItems: "center",
    },
    quickButtonActive: {
        backgroundColor: "#00FF8730",
        borderWidth: 1,
        borderColor: "#00FF87",
    },
    quickText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#888888",
    },
    quickTextActive: {
        color: "#00FF87",
    },
    confirmButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#00FF87",
        paddingVertical: 16,
        borderRadius: 16,
        gap: 8,
    },
    confirmText: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0A0A0A",
    },
});
