import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#f0f7f4",
          100: "#dcebe4",
          200: "#bcd6ca",
          300: "#91b9a8",
          400: "#639783",
          500: "#427a67",
          600: "#306152",
          700: "#284e43",
          800: "#223e37",
          900: "#1d342e",
          950: "#10251f",
        },
        sand: {
          50: "#fbf9f5",
          100: "#f5f0e6",
          200: "#e9decb",
          300: "#d8c39f",
          400: "#c5a36d",
          500: "#b88a4e",
          600: "#a37340",
          700: "#855b37",
          800: "#6d4b31",
          900: "#593e2b",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 37, 31, 0.04), 0 8px 24px rgba(16, 37, 31, 0.04)",
        modal: "0 24px 80px rgba(16, 37, 31, 0.22)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-manrope)", "var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
