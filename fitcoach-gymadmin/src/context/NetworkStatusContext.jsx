import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const NetworkStatusContext = createContext(null);

const SLOW_NETWORK_THRESHOLD = 5000; // 5 seconds

export const NetworkStatusProvider = ({ children }) => {
    const [isOnline, setIsOnline] = useState(true);
    const [isSlow, setIsSlow] = useState(false);
    const [pendingRequests, setPendingRequests] = useState(0);
    const [slowRequestTimer, setSlowRequestTimer] = useState(null);

    // Track pending requests
    const incrementPending = useCallback(() => {
        setPendingRequests((prev) => prev + 1);

        // Start slow network timer
        if (pendingRequests === 0) {
            const timer = setTimeout(() => {
                setIsSlow(true);
            }, SLOW_NETWORK_THRESHOLD);
            setSlowRequestTimer(timer);
        }
    }, [pendingRequests]);

    const decrementPending = useCallback(() => {
        setPendingRequests((prev) => Math.max(0, prev - 1));

        if (pendingRequests === 1) {
            // Last request completing
            if (slowRequestTimer) {
                clearTimeout(slowRequestTimer);
                setSlowRequestTimer(null);
            }
            setIsSlow(false);
        }
    }, [pendingRequests, slowRequestTimer]);

    // Online/offline detection
    useEffect(() => {
        const handleOnline = () => {
            setIsOnline(true);
            // Notify app that we're back online
            window.dispatchEvent(new CustomEvent("network-restored"));
        };

        const handleOffline = () => {
            setIsOnline(false);
            setIsSlow(false);
            if (slowRequestTimer) {
                clearTimeout(slowRequestTimer);
                setSlowRequestTimer(null);
            }
        };

        // Set initial state
        setIsOnline(navigator.onLine);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
            if (slowRequestTimer) {
                clearTimeout(slowRequestTimer);
            }
        };
    }, [slowRequestTimer]);

    // Listen for session expired events
    useEffect(() => {
        const handleSessionExpired = () => {
            // This will be handled by the API interceptor redirect
            // But we can also update state here if needed
        };

        window.addEventListener("session-expired", handleSessionExpired);
        return () => window.removeEventListener("session-expired", handleSessionExpired);
    }, []);

    const value = {
        isOnline,
        isSlow,
        pendingRequests,
        incrementPending,
        decrementPending,
    };

    return (
        <NetworkStatusContext.Provider value={value}>
            {children}
        </NetworkStatusContext.Provider>
    );
};

export const useNetworkStatus = () => {
    const context = useContext(NetworkStatusContext);
    if (!context) {
        throw new Error("useNetworkStatus must be used within a NetworkStatusProvider");
    }
    return context;
};

export default NetworkStatusContext;