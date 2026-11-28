import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          900: "#0b1d1b",
          800: "#102C29", // Primary Emerald Brand Color
          700: "#18423e",
          600: "#225a54",
        },
        gold: {
          300: "#e0cc9e",
          400: "#d4b884",
          500: "#C6A46C", // Champagne Gold Brand Color
          600: "#aa864e",
          700: "#866736",
        },
        ivory: {
          50: "#fdfbf7",
          100: "#F5F0E7", // Warm Ivory Brand Color
          200: "#eae2d1",
          300: "#ddd1b7",
        },
        silver: {
          100: "#f0f2f3",
          200: "#d9dcdf",
          300: "#BFC3C5", // Sterling Silver Brand Color
          400: "#9ea4a7",
          500: "#7c8387",
        },
        charcoal: {
          900: "#121212",
          800: "#202020", // Dark Text Brand Color
          700: "#333333",
          600: "#555555",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Playfair Display", "Cinzel", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Montserrat", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
