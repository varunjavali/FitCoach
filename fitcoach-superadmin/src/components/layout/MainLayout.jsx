import { useState } from "react";
import { Outlet } from "react-router-dom";

import {
  Box,
  Toolbar,
} from "@mui/material";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const drawerWidth = 260;

const MainLayout = () => {
  const [darkMode, setDarkMode] =
    useState(false);

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        bgcolor: "#F8FAFC",
      }}
    >
      {/* Sidebar */}

      <Sidebar />

      {/* Navbar */}

      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Content */}

      <Box
        component="main"
        sx={{
          flexGrow: 1,

          width: {
            md: `calc(100% - ${drawerWidth}px)`,
          },

          ml: {
            md: `${drawerWidth}px`,
          },

          minHeight: "100vh",

          bgcolor: "#F8FAFC",

          p: {
            xs: 2,
            sm: 3,
            md: 4,
          },
        }}
      >
        {/* Navbar Height */}

        <Toolbar />

        {/* Page Content */}

        <Outlet />

      </Box>
    </Box>
  );
};

export default MainLayout;