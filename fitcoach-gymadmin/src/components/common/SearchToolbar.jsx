import React from "react";
import { Box, TextField, InputAdornment, Stack } from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";

const styles = {
    root: {
        display: "flex",
        flexWrap: "wrap",
        gap: 1.5,
        p: 2,
        alignItems: "center",
    },
    search: { flex: 1, minWidth: 220 },
};

const SearchToolbar = ({ search, onSearchChange, placeholder = "Search...", children }) => (
    <Box sx={styles.root}>
        <TextField
            placeholder={placeholder}
            size="small"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            InputProps={{
                startAdornment: (
                    <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                    </InputAdornment>
                ),
            }}
            sx={styles.search}
        />
        {children && <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ ml: "auto" }}>
            {children}
        </Stack>}
    </Box>
);

export default SearchToolbar;