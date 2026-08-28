import React from "react";
import { Button, CircularProgress, Box } from "@mui/material";

const styles = {
    root: {
        position: "relative",
        minWidth: 120,
    },
    spinner: {
        color: "inherit",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    loadingContent: {
        display: "flex",
        alignItems: "center",
        gap: 1,
    },
};

/**
 * Button with built-in loading state to prevent duplicate submissions
 */
const ButtonLoading = ({
    loading = false,
    disabled = false,
    children,
    startIcon,
    endIcon,
    loadingText = "Loading...",
    loadingIcon = <CircularProgress size={20} />,
    preventDoubleClick = true,
    onClick,
    ...props
}) => {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const handleClick = (event) => {
        if (preventDoubleClick && (loading || isSubmitting || disabled)) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }

        if (preventDoubleClick && !loading && !disabled) {
            setIsSubmitting(true);
            // Auto-reset after a reasonable time as fallback
            const timeout = setTimeout(() => setIsSubmitting(false), 10000);
            // Clean up on unmount
            return () => clearTimeout(timeout);
        }

        onClick?.(event);
    };

    const isLoading = loading || isSubmitting;

    // Determine what to show
    const buttonContent = isLoading ? (
        <Box sx={styles.loadingContent}>
            {loadingIcon}
            <span>{loadingText || children}</span>
        </Box>
    ) : (
        children
    );

    const buttonStartIcon = isLoading ? null : startIcon;
    const buttonEndIcon = isLoading ? null : endIcon;

    return (
        <Button
            disabled={disabled || isLoading}
            startIcon={buttonStartIcon}
            endIcon={buttonEndIcon}
            onClick={handleClick}
            sx={styles.root}
            {...props}
        >
            {buttonContent}
        </Button>
    );
};

/**
 * Submit button specifically for forms
 */
export const SubmitButton = ({
    loading = false,
    disabled = false,
    children = "Submit",
    loadingText = "Saving...",
    type = "submit",
    fullWidth = false,
    variant = "contained",
    size = "medium",
    ...props
}) => {
    return (
        <ButtonLoading
            loading={loading}
            disabled={disabled}
            loadingText={loadingText}
            type={type}
            fullWidth={fullWidth}
            variant={variant}
            size={size}
            {...props}
        >
            {children}
        </ButtonLoading>
    );
};

/**
 * Action button for non-form actions (delete, approve, etc.)
 */
export const ActionButton = ({
    loading = false,
    disabled = false,
    children,
    loadingText = "Processing...",
    confirm = false,
    confirmMessage = "Are you sure?",
    onClick,
    ...props
}) => {
    const handleClick = (event) => {
        if (confirm && !loading && !disabled) {
            if (!window.confirm(confirmMessage)) {
                event.preventDefault();
                return;
            }
        }
        onClick?.(event);
    };

    return (
        <ButtonLoading
            loading={loading}
            disabled={disabled}
            loadingText={loadingText}
            onClick={handleClick}
            {...props}
        >
            {children}
        </ButtonLoading>
    );
};

export default ButtonLoading;