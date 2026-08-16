import React from "react";
import { Box, Typography, Button, TextField, InputAdornment, IconButton } from "@mui/material";
import { SearchOff as SearchOffIcon, Clear as ClearIcon, Refresh as RefreshIcon, FilterListOff as FilterOffIcon } from "@mui/icons-material";

const styles = {
    root: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "250px",
        textAlign: "center",
        p: 4,
    },
    iconCircle: {
        width: 64,
        height: 64,
        borderRadius: "50%",
        bgcolor: "grey.100",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mb: 2,
    },
    icon: { fontSize: 28, color: "grey.400" },
    description: { mt: 0.5, maxWidth: 360 },
    actions: { mt: 2.5, display: "flex", gap: 1.5, flexWrap: "wrap", justifyContent: "center" },
};

const NoSearchResults = ({
    searchQuery = "",
    hasActiveFilters = false,
    title,
    description,
    onClearSearch,
    onClearFilters,
    onRefresh,
    showSearchField = false,
    searchValue = "",
    onSearchChange = () => { },
    placeholder = "Search...",
}) => {
    const defaultTitle = searchQuery
        ? `No results for "${searchQuery}"`
        : hasActiveFilters
            ? "No results match your filters"
            : "No results found";

    const defaultDescription = searchQuery
        ? `We couldn't find anything matching "${searchQuery}".`
        : hasActiveFilters
            ? "Try adjusting your filters or search terms."
            : "There are no items to display at the moment.";

    return (
        <Box sx={styles.root}>
            <Box sx={styles.iconCircle}>
                <SearchOffIcon sx={styles.icon} />
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom>
                {title || defaultTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={styles.description}>
                {description || defaultDescription}
            </Typography>

            {showSearchField && (
                <TextField
                    size="small"
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={placeholder}
                    sx={{ mt: 2, mb: 1, minWidth: 280 }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <IconButton onClick={onClearSearch} disabled={!searchValue} edge="start">
                                    <ClearIcon fontSize="small" />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
            )}

            <Box sx={styles.actions}>
                {searchQuery && onClearSearch && (
                    <Button variant="outlined" startIcon={<ClearIcon />} onClick={onClearSearch}>
                        Clear Search
                    </Button>
                )}
                {hasActiveFilters && onClearFilters && (
                    <Button variant="outlined" startIcon={<FilterOffIcon />} onClick={onClearFilters}>
                        Reset Filters
                    </Button>
                )}
                {onRefresh && (
                    <Button variant="contained" startIcon={<RefreshIcon />} onClick={onRefresh}>
                        Refresh
                    </Button>
                )}
            </Box>
        </Box>
    );
};

export default NoSearchResults;