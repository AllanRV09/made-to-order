"use client";

import { createTheme } from "@mui/material/styles";
import { esES } from "@mui/material/locale";

const theme = createTheme(
  {
    cssVariables: true,
    palette: {
      primary: { main: "#9c2c5a" },
      background: { default: "#fdf8f5" },
    },
    typography: {
      fontFamily: "var(--font-geist-sans), sans-serif",
      fontSize: 16,
      button: { textTransform: "none", fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        // Large touch targets for mobile users
        styleOverrides: { root: { minHeight: 48 } },
      },
    },
  },
  esES,
);

export default theme;
