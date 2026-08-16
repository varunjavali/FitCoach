import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { NetworkStatusProvider } from "../context/NetworkStatusContext";
import { queryClient } from "../services/queryClient";

const styles = {
    root: {
        minHeight: "100vh",
    },
};

/**
 * Main provider wrapper for the application
 * Includes React Query, Network Status, and other global providers
 */
const QueryProvider = ({ children }) => {
    return (
        <QueryClientProvider client={queryClient}>
            <NetworkStatusProvider>
                <div sx={styles.root}>
                    {children}
                </div>
            </NetworkStatusProvider>
        </QueryClientProvider>
    );
};

export default QueryProvider;