/**
 * TimePickerCard Component
 * 
 * Date and time slot selection.
 * Shows available slots with color coding.
 */

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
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
// TIME SLOTS
// ============================================

interface TimeSlot {
    start: string;
    end: string;
    available: boolean;
    price?: number;
}

function generateTimeSlots(): TimeSlot[] {
    const slots: TimeSlot[] = [];
    for (let hour = 9; hour < 22; hour++) {
        slots.push({
            start: `${hour.toString().padStart(2, "0")}:00`,
            end: `${(hour + 1).toString().padStart(2, "0")}:00`,
            available: Math.random() > 0.3, // Random availability for demo
        });
    }
    return slots;
}

// ============================================
// DATE OPTIONS
// ============================================

function getNextDays(count: number): { date: string; label: string; day: string }[] {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result = [];

    for (let i = 0; i < count; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);

        result.push({
            date: date.toISOString().split("T")[0],
            label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : date.getDate().toString(),
            day: i <= 1 ? "" : days[date.getDay()],
        });
    }

    return result;
}

// ============================================
// COMPONENT
// ============================================

export function TimePickerCard() {
    const venue = useAgentStore((store) => store.state.venue);
    const processInput = useAgentStore((store) => store.processInput);

    const [selectedDate, setSelectedDate] = useState<string>(getNextDays(1)[0].date);
    const [slots] = useState<TimeSlot[]>(generateTimeSlots());

    const dates = getNextDays(7);

    const handleSelectSlot = (slot: TimeSlot) => {
        if (slot.available) {
            processInput(`${slot.start} to ${slot.end}`);
        }
    };

    const formatTime = (time: string) => {
        const hour = parseInt(time.split(":")[0], 10);
        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        return `${displayHour} ${period}`;
    };

    return (
        <Animated.View entering={FadeIn.duration(400)} style={styles.container}>
            <Text style={styles.title}>When do you want to play?</Text>
            <Text style={styles.subtitle}>{venue?.name}</Text>

            {/* Date Selector */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dateScroll}
            >
                {dates.map((date, index) => (
                    <Animated.View
                        key={date.date}
                        entering={FadeInUp.duration(300).delay(index * 50)}
                    >
                        <TouchableOpacity
                            style={[
                                styles.dateButton,
                                selectedDate === date.date && styles.dateButtonActive,
                            ]}
                            onPress={() => setSelectedDate(date.date)}
                        >
                            <Text style={[
                                styles.dateLabel,
                                selectedDate === date.date && styles.dateLabelActive,
                            ]}>
                                {date.label}
                            </Text>
                            {date.day && (
                                <Text style={[
                                    styles.dateDay,
                                    selectedDate === date.date && styles.dateLabelActive,
                                ]}>
                                    {date.day}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </Animated.View>
                ))}
            </ScrollView>

            {/* Time Slots Grid */}
            <View style={styles.slotsContainer}>
                <View style={styles.legend}>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: "#00FF87" }]} />
                        <Text style={styles.legendText}>Available</Text>
                    </View>
                    <View style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: "#333333" }]} />
                        <Text style={styles.legendText}>Booked</Text>
                    </View>
                </View>

                <View style={styles.slotsGrid}>
                    {slots.map((slot, index) => (
                        <Animated.View
                            key={slot.start}
                            entering={FadeInUp.duration(300).delay(index * 30)}
                        >
                            <TouchableOpacity
                                style={[
                                    styles.slotButton,
                                    slot.available ? styles.slotAvailable : styles.slotBooked,
                                ]}
                                onPress={() => handleSelectSlot(slot)}
                                disabled={!slot.available}
                            >
                                <Text style={[
                                    styles.slotTime,
                                    slot.available ? styles.slotTimeAvailable : styles.slotTimeBooked,
                                ]}>
                                    {formatTime(slot.start)}
                                </Text>
                            </TouchableOpacity>
                        </Animated.View>
                    ))}
                </View>
            </View>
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
        color: "#00FF87",
        marginTop: 4,
        marginBottom: 20,
    },
    dateScroll: {
        gap: 8,
        marginBottom: 24,
    },
    dateButton: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: "#252525",
        alignItems: "center",
        minWidth: 70,
    },
    dateButtonActive: {
        backgroundColor: "#00FF87",
    },
    dateLabel: {
        fontSize: 14,
        fontWeight: "600",
        color: "#FFFFFF",
    },
    dateLabelActive: {
        color: "#0A0A0A",
    },
    dateDay: {
        fontSize: 11,
        color: "#888888",
        marginTop: 2,
    },
    slotsContainer: {},
    legend: {
        flexDirection: "row",
        marginBottom: 16,
        gap: 16,
    },
    legendItem: {
        flexDirection: "row",
        alignItems: "center",
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 6,
    },
    legendText: {
        fontSize: 12,
        color: "#888888",
    },
    slotsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    slotButton: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 10,
        minWidth: 75,
        alignItems: "center",
    },
    slotAvailable: {
        backgroundColor: "#00FF8720",
        borderWidth: 1,
        borderColor: "#00FF8740",
    },
    slotBooked: {
        backgroundColor: "#252525",
    },
    slotTime: {
        fontSize: 13,
        fontWeight: "600",
    },
    slotTimeAvailable: {
        color: "#00FF87",
    },
    slotTimeBooked: {
        color: "#555555",
    },
});
