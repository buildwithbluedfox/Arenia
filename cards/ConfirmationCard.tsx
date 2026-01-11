/**
 * ConfirmationCard Component
 * 
 * Booking confirmation with success animation.
 * Shows booking details and option to book again.
 */

import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Share } from "react-native";
import Animated, {
    FadeIn,
    FadeInUp,
    ZoomIn,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withSequence,
    withDelay,
    withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useAgentStore } from "../store/useAgentStore";

// ============================================
// COMPONENT
// ============================================

export function ConfirmationCard() {
    const state = useAgentStore((store) => store.state);
    const reset = useAgentStore((store) => store.reset);

    const { venue, time, date, players, sport } = state;

    // Celebration animation
    const checkScale = useSharedValue(0);
    const checkRotate = useSharedValue(-45);

    useEffect(() => {
        checkScale.value = withDelay(
            200,
            withSpring(1, { damping: 8, stiffness: 100 })
        );
        checkRotate.value = withDelay(
            200,
            withSpring(0, { damping: 8, stiffness: 100 })
        );
    }, []);

    const checkStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: checkScale.value },
            { rotate: `${checkRotate.value}deg` },
        ],
    }));

    const formatDate = (dateString?: string) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        return date.toLocaleDateString("en-IN", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
        });
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `🏸 I just booked ${sport === "pickleball" ? "Pickleball" : "Box Cricket"} at ${venue?.name}!\n\n📅 ${formatDate(date)}\n⏰ ${time?.start} - ${time?.end}\n👥 ${players} players\n\nBooked via Arenia 🏟️`,
            });
        } catch (error) {
            console.error("Share error:", error);
        }
    };

    const handleBookAnother = () => {
        reset();
    };

    // Generate booking ID
    const bookingId = `AR${Date.now().toString(36).toUpperCase().slice(-8)}`;

    return (
        <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
            {/* Success Icon */}
            <Animated.View style={[styles.successIcon, checkStyle]}>
                <View style={styles.successCircle}>
                    <Ionicons name="checkmark" size={48} color="#0A0A0A" />
                </View>
            </Animated.View>

            <Animated.Text
                entering={FadeInUp.duration(400).delay(300)}
                style={styles.title}
            >
                You're all set! 🎉
            </Animated.Text>

            <Animated.Text
                entering={FadeInUp.duration(400).delay(400)}
                style={styles.subtitle}
            >
                See you at the court
            </Animated.Text>

            {/* Booking ID */}
            <Animated.View
                entering={FadeInUp.duration(400).delay(500)}
                style={styles.bookingIdContainer}
            >
                <Text style={styles.bookingIdLabel}>Booking ID</Text>
                <Text style={styles.bookingId}>{bookingId}</Text>
            </Animated.View>

            {/* Booking Details */}
            <Animated.View
                entering={FadeInUp.duration(400).delay(600)}
                style={styles.detailsCard}
            >
                <View style={styles.detailRow}>
                    <Ionicons name="location" size={20} color="#00FF87" />
                    <View style={styles.detailInfo}>
                        <Text style={styles.detailLabel}>Venue</Text>
                        <Text style={styles.detailValue}>{venue?.name}</Text>
                        <Text style={styles.detailAddress}>{venue?.address}</Text>
                    </View>
                </View>

                <View style={styles.detailDivider} />

                <View style={styles.detailsGrid}>
                    <View style={styles.detailItem}>
                        <Ionicons name="calendar" size={18} color="#888888" />
                        <Text style={styles.gridLabel}>Date</Text>
                        <Text style={styles.gridValue}>{formatDate(date)}</Text>
                    </View>

                    <View style={styles.detailItem}>
                        <Ionicons name="time" size={18} color="#888888" />
                        <Text style={styles.gridLabel}>Time</Text>
                        <Text style={styles.gridValue}>{time?.start} - {time?.end}</Text>
                    </View>

                    <View style={styles.detailItem}>
                        <Ionicons name="people" size={18} color="#888888" />
                        <Text style={styles.gridLabel}>Players</Text>
                        <Text style={styles.gridValue}>{players}</Text>
                    </View>

                    <View style={styles.detailItem}>
                        <Ionicons
                            name={sport === "pickleball" ? "tennisball" : "baseball"}
                            size={18}
                            color="#888888"
                        />
                        <Text style={styles.gridLabel}>Sport</Text>
                        <Text style={styles.gridValue}>
                            {sport === "pickleball" ? "Pickleball" : "Box Cricket"}
                        </Text>
                    </View>
                </View>
            </Animated.View>

            {/* Email Notification */}
            <Animated.View
                entering={FadeInUp.duration(400).delay(700)}
                style={styles.emailNote}
            >
                <Ionicons name="mail" size={16} color="#888888" />
                <Text style={styles.emailText}>
                    Confirmation sent to your email
                </Text>
            </Animated.View>

            {/* Actions */}
            <Animated.View
                entering={FadeInUp.duration(400).delay(800)}
                style={styles.actionsRow}
            >
                <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                    <Ionicons name="share-social" size={20} color="#00FF87" />
                    <Text style={styles.shareText}>Share</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.bookAgainButton} onPress={handleBookAnother}>
                    <Text style={styles.bookAgainText}>Book Another</Text>
                    <Ionicons name="add" size={20} color="#0A0A0A" />
                </TouchableOpacity>
            </Animated.View>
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
        alignItems: "center",
    },
    successIcon: {
        marginBottom: 20,
    },
    successCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#00FF87",
        justifyContent: "center",
        alignItems: "center",
    },
    title: {
        fontSize: 26,
        fontWeight: "700",
        color: "#FFFFFF",
        textAlign: "center",
    },
    subtitle: {
        fontSize: 16,
        color: "#888888",
        marginTop: 8,
        marginBottom: 24,
    },
    bookingIdContainer: {
        backgroundColor: "#252525",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 24,
    },
    bookingIdLabel: {
        fontSize: 12,
        color: "#888888",
    },
    bookingId: {
        fontSize: 14,
        fontWeight: "700",
        color: "#00FF87",
        letterSpacing: 1,
    },
    detailsCard: {
        width: "100%",
        backgroundColor: "#252525",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: "row",
        alignItems: "flex-start",
    },
    detailInfo: {
        flex: 1,
        marginLeft: 12,
    },
    detailLabel: {
        fontSize: 12,
        color: "#888888",
    },
    detailValue: {
        fontSize: 16,
        fontWeight: "600",
        color: "#FFFFFF",
        marginTop: 2,
    },
    detailAddress: {
        fontSize: 13,
        color: "#666666",
        marginTop: 4,
    },
    detailDivider: {
        height: 1,
        backgroundColor: "#333333",
        marginVertical: 16,
    },
    detailsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    detailItem: {
        width: "50%",
        marginBottom: 12,
    },
    gridLabel: {
        fontSize: 12,
        color: "#888888",
        marginTop: 4,
    },
    gridValue: {
        fontSize: 14,
        fontWeight: "600",
        color: "#FFFFFF",
        marginTop: 2,
    },
    emailNote: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 24,
    },
    emailText: {
        fontSize: 14,
        color: "#888888",
    },
    actionsRow: {
        flexDirection: "row",
        width: "100%",
        gap: 12,
    },
    shareButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#00FF8720",
        borderWidth: 1,
        borderColor: "#00FF8740",
        paddingVertical: 14,
        borderRadius: 14,
        gap: 8,
    },
    shareText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#00FF87",
    },
    bookAgainButton: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#00FF87",
        paddingVertical: 14,
        borderRadius: 14,
        gap: 8,
    },
    bookAgainText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#0A0A0A",
    },
});
