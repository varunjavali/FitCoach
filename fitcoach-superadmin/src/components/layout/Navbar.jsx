import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  Tooltip,
  TextField,
  InputAdornment,
} from "@mui/material";

import {
  Search,
  Notifications,
  DarkMode,
  LightMode,
  AccountCircle,
} from "@mui/icons-material";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = ({ darkMode, setDarkMode }) => {
  const navigate = useNavigate();

  const { logout } = useAuth();

  const [anchorEl, setAnchorEl] = useState(null);

  const open = Boolean(anchorEl);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <AppBar
      position="fixed"
      elevation={1}
      sx={{
        width: {
          md: "calc(100% - 260px)",
        },
        ml: {
          md: "260px",
        },
        bgcolor: "#fff",
        color: "#0F172A",
      }}
    >
      <Toolbar>

        <Typography
          variant="h6"
          fontWeight={700}
          sx={{
            display: {
              xs: "none",
              md: "block",
            },
          }}
        >
          Super Admin Panel
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Box
          sx={{
            width: 300,
            mr: 2,
            display: {
              xs: "none",
              md: "block",
            },
          }}
        >
          <TextField
            placeholder="Search..."
            size="small"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Tooltip title="Theme">

          <IconButton
            onClick={() =>
              setDarkMode(!darkMode)
            }
          >
            {darkMode ? (
              <LightMode />
            ) : (
              <DarkMode />
            )}
          </IconButton>

        </Tooltip>

        <Tooltip title="Notifications">

          <IconButton>

            <Badge
              badgeContent={4}
              color="error"
            >
              <Notifications />
            </Badge>

          </IconButton>

        </Tooltip>

        <Tooltip title="Profile">

          <IconButton
            onClick={handleMenuOpen}
          >
            <Avatar
              sx={{
                bgcolor: "#2563EB",
              }}
            >
              A
            </Avatar>
          </IconButton>

        </Tooltip>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              navigate("/profile");
              handleMenuClose();
            }}
          >
            <AccountCircle
              sx={{
                mr: 1,
              }}
            />
            Profile
          </MenuItem>

          <MenuItem
            onClick={() => {
              navigate("/settings");
              handleMenuClose();
            }}
          >
            Settings
          </MenuItem>

          <MenuItem
            onClick={handleLogout}
          >
            Logout
          </MenuItem>

        </Menu>

      </Toolbar>
    </AppBar>
  );
};

export default Navbar;