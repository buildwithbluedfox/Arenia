/**
 * VenueListCard Component
 * 
 * Displays list of nearby venues for the selected sport.
 * Tap to select a venue.
 */

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView } from "react-native";
import Animated, {
    FadeIn,
    FadeInRight,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useAgentStore } from "../store/useAgentStore";
import { Venue } from "../agent/state";

// ============================================
// COMPONENT
// ============================================

export function VenueListCard() {
    const venues = useAgentStore((store) => store.state.venues);
    const sport = useAgentStore((store) => store.state.sport);
    const processInput = useAgentStore((store) => store.processInput);

    if (!venues || venues.length === 0) {
        return (
            <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
                <Text style={styles.title}>No venues found</Text>
                <Text style={styles.subtitle}>Try a different area</Text>
            </Animated.View>
        );
    }

    const handleSelectVenue = (index: number) => {
        processInput(`venue ${index + 1}`);
    };

    return (
        <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
            <Text style={styles.title}>
                {sport === "pickleball" ? "🏓 Pickleball Courts" : "🏏 Box Cricket Turfs"}
            </Text>
            <Text style={styles.subtitle}>Near you • Tap to select</Text>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.venueScroll}
            >
                {venues.map((venue, index) => (
                    <VenueCard
                        key={venue.id}
                        venue={venue}
                        index={index}
                        onPress={() => handleSelectVenue(index)}
                    />
                ))}
            </ScrollView>
        </Animated.View>
    );
}

// ============================================
// VENUE CARD ITEM
// ============================================

interface VenueCardProps {
    venue: Venue;
    index: number;
    onPress: () => void;
}

function VenueCard({ venue, index, onPress }: VenueCardProps) {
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
            entering={FadeInRight.duration(400).delay(index * 100)}
            style={animatedStyle}
        >
            <TouchableOpacity
                style={styles.venueCard}
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                activeOpacity={0.9}
            >
                {/* Venue Image */}
                <View style={styles.imageContainer}>
                    <View style={styles.imagePlaceholder}>
                        <Ionicons name="location" size={32} color="#00FF87" />
                    </View>
                    <View style={styles.distanceBadge}>
                        <Text style={styles.distanceText}>{venue.distance}</Text>
                    </View>
                </View>

                {/* Venue Info */}
                <View style={styles.venueInfo}>
                    <Text style={styles.venueName} numberOfLines={1}>
                        {venue.name}
                    </Text>

                    <View style={styles.ratingRow}>
                        <Ionicons name="star" size={14} color="#FFD700" />
                        <Text style={styles.ratingText}>{venue.rating}</Text>
                        <Text style={styles.courtsText}>
                            • {venue.courtsAvailable} {venue.courtsAvailable === 1 ? "court" : "courts"}
                        </Text>
                    </View>

                    <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>From</Text>
                        <Text style={styles.priceValue}>₹{venue.pricePerSlot}</Text>
                        <Text style={styles.priceUnit}>/slot</Text>
                    </View>

                    {/* Amenities */}
                    <View style={styles.amenitiesRow}>
                        {venue.amenities.slice(0, 3).map((amenity, i) => (
                            <View key={i} style={styles.amenityBadge}>
                                <Text style={styles.amenityText}>{amenity}</Text>
                            </View>
                        ))}
                    </View>
                </View>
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
    },
    subtitle: {
        fontSize: 14,
        color: "#888888",
        marginTop: 4,
        marginBottom: 20,
    },
    venueScroll: {
        paddingRight: 24,
        gap: 16,
    },
    venueCard: {
        width: 240,
        backgroundColor: "#252525",
        borderRadius: 16,
        overflow: "hidden",
    },
    imageContainer: {
        height: 120,
        position: "relative",
    },
    imagePlaceholder: {
        width: "100%",
        height: "100%",
        backgroundColor: "#1E1E1E",
        justifyContent: "center",
        alignItems: "center",
    },
    distanceBadge: {
        position: "absolute",
        top: 12,
        right: 12,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    distanceText: {
        color: "#FFFFFF",
        fontSize: 12,
        fontWeight: "600",
    },
    venueInfo: {
        padding: 16,
    },
    venueName: {
        fontSize: 16,
        fontWeight: "700",
        color: "#FFFFFF",
    },
    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
    },
    ratingText: {
        fontSize: 14,
        color: "#FFFFFF",
        marginLeft: 4,
        fontWeight: "600",
    },
    courtsText: {
        fontSize: 14,
        color: "#888888",
        marginLeft: 4,
    },
    priceRow: {
        flexDirection: "row",
        alignItems: "baseline",
        marginTop: 12,
    },
    priceLabel: {
        fontSize: 12,
        color: "#888888",
    },
    priceValue: {
        fontSize: 20,
        fontWeight: "700",
        color: "#00FF87",
        marginLeft: 4,
    },
    priceUnit: {
        fontSize: 12,
        color: "#888888",
        marginLeft: 2,
    },
    amenitiesRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 12,
        gap: 6,
    },
    amenityBadge: {
        backgroundColor: "#1A1A1A",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    amenityText: {
        fontSize: 11,
        color: "#888888",
    },
});
