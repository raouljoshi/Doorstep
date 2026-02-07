import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f7ff",
          100: "#e0efff",
          200: "#b8dbff",
          300: "#7abfff",
          400: "#3a9eff",
          500: "#0f7ff0",
          600: "#0063cc",
          700: "#004fa6",
          800: "#004489",
          900: "#003a71",
        },
        warm: {
          50: "#fdf8f0",
          100: "#faebd7",
          200: "#f5d6ae",
          300: "#eebb7b",
          400: "#e69a47",
          500: "#df7e22",
          600: "#c96418",
          700: "#a74c16",
          800: "#873d19",
          900: "#6f3418",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
