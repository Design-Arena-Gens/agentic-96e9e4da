import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef8ff",
          100: "#d9eefe",
          200: "#b5dcfd",
          300: "#83c4fb",
          400: "#4aa4f7",
          500: "#1a80f0",
          600: "#0f63d8",
          700: "#0f56b2",
          800: "#12498f",
          900: "#123e74"
        }
      }
    }
  },
  plugins: []
};

export default config;
