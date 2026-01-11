/**
 * PromptInput Component
 * 
 * Bottom persistent input for user commands.
 * Clean design with soft glow on focus.
 */

import React, { useState, useRef } from "react";
import {
    View,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Keyboard,
    ActivityIndicator,
} from "react-native";
import Animated, {
    useAnimatedStyle,
    withSpring,
    useSharedValue,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

// ============================================
// PROPS
// ============================================

interface PromptInputProps {
    onSubmit: (text: string) => void;
    isProcessing?: boolean;
    placeholder?: string;
}

// ============================================
// COMPONENT
// ============================================

export function PromptInput({
    onSubmit,
    isProcessing = false,
    placeholder = "Type your request..."
}: PromptInputProps) {
    const [text, setText] = useState("");
    const inputRef = useRef<TextInput>(null);
    const scale = useSharedValue(1);

    const handleSubmit = () => {
        if (text.trim() && !isProcessing) {
            onSubmit(text.trim());
            setText("");
            Keyboard.dismiss();
        }
    };

    const handlePressIn = () => {
        scale.value = withSpring(0.95);
    };

    const handlePressOut = () => {
        scale.value = withSpring(1);
    };

    const buttonStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const canSubmit = text.trim().length > 0 && !isProcessing;

    return (
        <View style={styles.container}>
            <View style={styles.inputWrapper}>
                <TextInput
                    ref={inputRef}
                    style={styles.input}
                    value={text}
                    onChangeText={setText}
                    placeholder={placeholder}
                    placeholderTextColor="#666666"
                    onSubmitEditing={handleSubmit}
                    returnKeyType="send"
                    editable={!isProcessing}
                    multiline={false}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <Animated.View style={buttonStyle}>
                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            canSubmit ? styles.sendButtonActive : styles.sendButtonInactive,
                        ]}
                        onPress={handleSubmit}
                        onPressIn={handlePressIn}
                        onPressOut={handlePressOut}
                        disabled={!canSubmit}
                        activeOpacity={0.8}
                    >
                        {isProcessing ? (
                            <ActivityIndicator color="#0A0A0A" size="small" />
                        ) : (
                            <Ionicons
                                name="arrow-up"
                                size={22}
                                color={canSubmit ? "#0A0A0A" : "#444444"}
                            />
                        )}
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </View>
    );
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        paddingBottom: 24,
        backgroundColor: "#0A0A0A",
        borderTopWidth: 1,
        borderTopColor: "#1A1A1A",
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#1A1A1A",
        borderRadius: 24,
        paddingLeft: 20,
        paddingRight: 6,
        paddingVertical: 6,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: "#FFFFFF",
        paddingVertical: 10,
        maxHeight: 100,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    sendButtonActive: {
        backgroundColor: "#00FF87",
    },
    sendButtonInactive: {
        backgroundColor: "#2A2A2A",
    },
});
