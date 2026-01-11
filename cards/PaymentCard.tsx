/**
 * PaymentCard Component
 * 
 * Payment summary and confirmation.
 * Shows booking details and payment button.
 */

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import Animated, {
    FadeIn,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withSequence,
    withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useAgentStore } from "../store/useAgentStore";

// ============================================
// COMPONENT
// ============================================

export function PaymentCard() {
    const state = useAgentStore((store) => store.state);
    const simulatePaymentSuccess = useAgentStore((store) => store.simulatePaymentSuccess);

    const [isProcessing, setIsProcessing] = useState(false);
    const buttonScale = useSharedValue(1);

    const { venue, time, date, players, sport } = state;

    // Calculate total
    const pricePerSlot = venue?.pricePerSlot || 0;
    const total = pricePerSlot;

    const handlePay = async () => {
        setIsProcessing(true);
        buttonScale.value = withSequence(
            withTiming(0.95, { duration: 100 }),
            withTiming(1, { duration: 100 })
        );

        // Simulate payment processing
        await new Promise((resolve) => setTimeout(resolve, 2000));

        setIsProcessing(false);
        simulatePaymentSuccess();
    };

    const buttonStyle = useAnimatedStyle(() => ({
        transform: [{ scale: buttonScale.value }],
    }));

    const formatDate = (dateString?: string) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-IN", {
            weekday: "short",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
            <Text style={styles.title}>Ready to book?</Text>

            {/* Booking Summary */}
            <View style={styles.summaryCard}>
                <Animated.View
                    entering={FadeInUp.duration(300).delay(100)}
                    style={styles.summaryRow}
                >
                    <View style={styles.summaryIcon}>
                        <Ionicons name="location" size={20} color="#00FF87" />
                    </View>
                    <View style={styles.summaryInfo}>
                        <Text style={styles.summaryLabel}>Venue</Text>
                        <Text style={styles.summaryValue}>{venue?.name}</Text>
                    </View>
                </Animated.View>

                <View style={styles.divider} />

                <Animated.View
                    entering={FadeInUp.duration(300).delay(200)}
                    style={styles.summaryRow}
                >
                    <View style={styles.summaryIcon}>
                        <Ionicons name="calendar" size={20} color="#00FF87" />
                    </View>
                    <View style={styles.summaryInfo}>
                        <Text style={styles.summaryLabel}>Date & Time</Text>
                        <Text style={styles.summaryValue}>
                            {formatDate(date)} • {time?.start} - {time?.end}
                        </Text>
                    </View>
                </Animated.View>

                <View style={styles.divider} />

                <Animated.View
                    entering={FadeInUp.duration(300).delay(300)}
                    style={styles.summaryRow}
                >
                    <View style={styles.summaryIcon}>
                        <Ionicons name="people" size={20} color="#00FF87" />
                    </View>
                    <View style={styles.summaryInfo}>
                        <Text style={styles.summaryLabel}>Players</Text>
                        <Text style={styles.summaryValue}>{players} players</Text>
                    </View>
                </Animated.View>

                <View style={styles.divider} />

                <Animated.View
                    entering={FadeInUp.duration(300).delay(400)}
                    style={styles.summaryRow}
                >
                    <View style={styles.summaryIcon}>
                        <Ionicons
                            name={sport === "pickleball" ? "tennisball" : "baseball"}
                            size={20}
                            color="#00FF87"
                        />
                    </View>
                    <View style={styles.summaryInfo}>
                        <Text style={styles.summaryLabel}>Sport</Text>
                        <Text style={styles.summaryValue}>
                            {sport === "pickleball" ? "Pickleball" : "Box Cricket"}
                        </Text>
                    </View>
                </Animated.View>
            </View>

            {/* Price Breakdown */}
            <Animated.View
                entering={FadeInUp.duration(300).delay(500)}
                style={styles.priceCard}
            >
                <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Slot Charge</Text>
                    <Text style={styles.priceValue}>₹{pricePerSlot}</Text>
                </View>
                <View style={styles.priceDivider} />
                <View style={styles.priceRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>₹{total}</Text>
                </View>
            </Animated.View>

            {/* Pay Button */}
            <Animated.View style={buttonStyle}>
                <TouchableOpacity
                    style={[styles.payButton, isProcessing && styles.payButtonProcessing]}
                    onPress={handlePay}
                    disabled={isProcessing}
                    activeOpacity={0.9}
                >
                    {isProcessing ? (
                        <>
                            <ActivityIndicator color="#0A0A0A" size="small" />
                            <Text style={styles.payText}>Processing...</Text>
                        </>
                    ) : (
                        <>
                            <Text style={styles.payText}>Pay ₹{total}</Text>
                            <Ionicons name="lock-closed" size={18} color="#0A0A0A" />
                        </>
                    )}
                </TouchableOpacity>
            </Animated.View>

            {/* Security Note */}
            <Text style={styles.securityNote}>
                🔒 Secured by Razorpay
            </Text>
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
        marginBottom: 20,
    },
    summaryCard: {
        backgroundColor: "#252525",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    summaryIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: "#00FF8715",
        justifyContent: "center",
        alignItems: "center",
    },
    summaryInfo: {
        flex: 1,
        marginLeft: 12,
    },
    summaryLabel: {
        fontSize: 12,
        color: "#888888",
    },
    summaryValue: {
        fontSize: 15,
        fontWeight: "600",
        color: "#FFFFFF",
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: "#333333",
        marginVertical: 12,
    },
    priceCard: {
        backgroundColor: "#252525",
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },
    priceRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    priceLabel: {
        fontSize: 14,
        color: "#888888",
    },
    priceValue: {
        fontSize: 14,
        color: "#FFFFFF",
    },
    priceDivider: {
        height: 1,
        backgroundColor: "#333333",
        marginVertical: 12,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
    },
    totalValue: {
        fontSize: 24,
        fontWeight: "700",
        color: "#00FF87",
    },
    payButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#00FF87",
        paddingVertical: 18,
        borderRadius: 16,
        gap: 10,
    },
    payButtonProcessing: {
        opacity: 0.8,
    },
    payText: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0A0A0A",
    },
    securityNote: {
        textAlign: "center",
        fontSize: 12,
        color: "#888888",
        marginTop: 16,
    },
});
