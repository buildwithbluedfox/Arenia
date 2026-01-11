/**
 * ChatBubble Component
 * 
 * Displays user and system messages in the conversation.
 * Clean, minimal design with subtle animations.
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, { FadeIn, SlideInLeft, SlideInRight } from "react-native-reanimated";
import { Message } from "../agent/state";

// ============================================
// PROPS
// ============================================

interface ChatBubbleProps {
    message: Message;
}

// ============================================
// COMPONENT
// ============================================

export function ChatBubble({ message }: ChatBubbleProps) {
    const isUser = message.type === "user";

    return (
        <Animated.View
            entering={isUser ? SlideInRight.duration(300) : SlideInLeft.duration(300)}
            style={[
                styles.container,
                isUser ? styles.userContainer : styles.systemContainer,
            ]}
        >
            <View
                style={[
                    styles.bubble,
                    isUser ? styles.userBubble : styles.systemBubble,
                ]}
            >
                <Text
                    style={[
                        styles.text,
                        isUser ? styles.userText : styles.systemText,
                    ]}
                >
                    {message.content}
                </Text>
            </View>
        </Animated.View>
    );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
    container: {
        marginVertical: 6,
        marginHorizontal: 16,
    },
    userContainer: {
        alignItems: "flex-end",
    },
    systemContainer: {
        alignItems: "flex-start",
    },
    bubble: {
        maxWidth: "80%",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
    },
    userBubble: {
        backgroundColor: "#00FF87",
        borderBottomRightRadius: 4,
    },
    systemBubble: {
        backgroundColor: "#1E1E1E",
        borderBottomLeftRadius: 4,
    },
    text: {
        fontSize: 16,
        lineHeight: 22,
    },
    userText: {
        color: "#0A0A0A",
        fontWeight: "500",
    },
    systemText: {
        color: "#FFFFFF",
    },
});
