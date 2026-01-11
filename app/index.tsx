/**
 * Arenia - Main Entry Point
 * 
 * ONE living interface. No screens. No navigation.
 * UI morphs based on user intent and agent state.
 */

import React, { useRef } from "react";
import {
    View,
    ScrollView,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import Animated, { FadeIn } from "react-native-reanimated";

// Components
import { DynamicFace } from "../components/DynamicFace";
import { PromptInput } from "../components/PromptInput";
import { ChatBubble } from "../components/ChatBubble";

// Store
import { useAgentStore } from "../store/useAgentStore";

// ============================================
// MAIN APP COMPONENT
// ============================================

export default function ArenaApp() {
    const messages = useAgentStore((store) => store.state.messages);
    const isProcessing = useAgentStore((store) => store.state.isProcessing);
    const processInput = useAgentStore((store) => store.processInput);
    const scrollViewRef = useRef<ScrollView>(null);

    const handleSubmit = async (input: string) => {
        await processInput(input);
        // Scroll to bottom after new message
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
            >
                {/* Main Content */}
                <ScrollView
                    ref={scrollViewRef}
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <Animated.View entering={FadeIn.duration(600)} style={styles.header}>
                        <View style={styles.logoContainer}>
                            <View style={styles.logo}>
                                <Animated.Text style={styles.logoText}>🏟️</Animated.Text>
                            </View>
                            <View>
                                <Animated.Text style={styles.appName}>ARENIA</Animated.Text>
                                <Animated.Text style={styles.tagline}>Book • Play • Win</Animated.Text>
                            </View>
                        </View>
                    </Animated.View>

                    {/* Chat Messages */}
                    <View style={styles.messagesContainer}>
                        {messages.map((message) => (
                            <ChatBubble key={message.id} message={message} />
                        ))}
                    </View>

                    {/* Dynamic Cards */}
                    <DynamicFace />

                    {/* Bottom Spacer */}
                    <View style={styles.bottomSpacer} />
                </ScrollView>

                {/* Bottom Input */}
                <PromptInput
                    onSubmit={handleSubmit}
                    isProcessing={isProcessing}
                    placeholder="Try 'book pickleball'..."
                />
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0A0A0A",
    },
    keyboardView: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingTop: 16,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 20,
    },
    logoContainer: {
        flexDirection: "row",
        alignItems: "center",
    },
    logo: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: "#1A1A1A",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    logoText: {
        fontSize: 24,
    },
    appName: {
        fontSize: 22,
        fontWeight: "800",
        color: "#FFFFFF",
        letterSpacing: 2,
    },
    tagline: {
        fontSize: 12,
        color: "#888888",
        marginTop: 2,
    },
    messagesContainer: {
        paddingBottom: 8,
    },
    bottomSpacer: {
        height: 20,
    },
});
