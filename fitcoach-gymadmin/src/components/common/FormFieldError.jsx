import React from "react";
import { FormHelperText, Alert, AlertTitle, IconButton, Box, Collapse } from "@mui/material";
import { Error as ErrorIcon, Info as InfoIcon, ExpandMore as ExpandIcon, ChevronRight as ChevronIcon } from "@mui/icons-material";

const styles = {
    errorText: { mt: 0.5, display: "flex", alignItems: "center", gap: 0.5 },
    helperText: { mt: 0.5, display: "flex", alignItems: "center", gap: 0.5 },
    inlineAlert: { mt: 1, mb: 0.5 },
    expandableAlert: { mt: 1, mb: 0.5 },
    errorIcon: { fontSize: 16, color: "error.main", flexShrink: 0 },
    infoIcon: { fontSize: 16, color: "info.main", flexShrink: 0 },
    expandButton: { p: 0.5, minWidth: "auto" },
};

/**
 * Inline field error message
 */
export const FormFieldError = ({
    error,
    helperText,
    showIcon = true,
    variant = "text", // 'text' | 'alert' | 'inline-alert'
}) => {
    if (!error && !helperText) return null;

    const hasError = Boolean(error);

    // Simple text variant
    if (variant === "text") {
        return (
            <FormHelperText sx={hasError ? styles.errorText : styles.helperText} error={hasError}>
                {showIcon && hasError && <ErrorIcon sx={styles.errorIcon} />}
                {showIcon && !hasError && helperText && <InfoIcon sx={styles.infoIcon} />}
                {error || helperText}
            </FormHelperText>
        );
    }

    // Inline alert variant
    if (variant === "inline-alert" && error) {
        return (
            <Alert severity="error" variant="standard" sx={styles.inlineAlert}>
                {error}
            </Alert>
        );
    }

    // Standard alert variant
    if (variant === "alert" && error) {
        return (
            <Alert severity="error" sx={styles.inlineAlert}>
                <AlertTitle>Error</AlertTitle>
                {error}
            </Alert>
        );
    }

    // Helper text only
    if (helperText && !error) {
        return (
            <FormHelperText sx={styles.helperText}>
                <InfoIcon sx={styles.infoIcon} />
                {helperText}
            </FormHelperText>
        );
    }

    return null;
};

/**
 * Expandable error details for complex validation errors
 */
export const ExpandableErrorDetails = ({
    title = "Validation Errors",
    errors = [],
    open = false,
    onToggle,
}) => {
    if (!errors.length) return null;

    return (
        <Alert severity="error" variant="outlined" sx={styles.expandableAlert}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <AlertTitle>{title} ({errors.length})</AlertTitle>
                <IconButton
                    size="small"
                    onClick={onToggle}
                    sx={styles.expandButton}
                    aria-expanded={open}
                    aria-label={open ? "Collapse errors" : "Expand errors"}
                >
                    {open ? <ExpandIcon /> : <ChevronIcon />}
                </IconButton>
            </Box>
            <Collapse in={open} timeout="auto" unmountOnExit>
                <Box sx={{ mt: 1, ml: 1, borderLeft: 2, borderColor: "error.main", pl: 2 }}>
                    {errors.map((err, index) => (
                        <Box key={index} sx={{ mb: 0.5 }}>
                            <Typography variant="body2" color="error.main" display="block">
                                {err.field && (
                                    <span sx={{ fontWeight: 600, mr: 1 }}>{err.field}:</span>
                                )}
                                {err.message || err}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            </Collapse>
        </Alert>
    );
};

/**
 * Server error mapper - converts API validation errors to field errors
 */
export const mapServerErrors = (validationErrors = {}) => {
    if (Array.isArray(validationErrors)) {
        return validationErrors.reduce((acc, err) => {
            const field = err.field || err.path || "general";
            if (!acc[field]) acc[field] = [];
            acc[field].push(err.message || err.msg || "Invalid value");
            return acc;
        }, {});
    }

    if (typeof validationErrors === "object" && validationErrors !== null) {
        return Object.entries(validationErrors).reduce((acc, [field, messages]) => {
            acc[field] = Array.isArray(messages) ? messages : [messages];
            return acc;
        }, {});
    }

    return {};
};

/**
 * Get first error for a field
 */
export const getFieldError = (errors = {}, fieldName) => {
    const fieldErrors = errors[fieldName];
    if (!fieldErrors) return null;
    return Array.isArray(fieldErrors) ? fieldErrors[0] : fieldErrors;
};

/**
 * Check if field has error
 */
export const hasFieldError = (errors = {}, fieldName) => {
    return Boolean(getFieldError(errors, fieldName));
};

export default FormFieldError;