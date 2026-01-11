/**
 * Arenia - Main App Entry
 * 
 * This is the single living interface.
 * No screens, no navigation - just one morphing surface.
 */

import React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import ArenaApp from "./app/index";

export default function App() {
  return (
    <GestureHandlerRootView style={styles.container}>
      <ArenaApp />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
