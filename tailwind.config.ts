import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0C10",
        coal: "#14151B",
        charcoal: "#1B1C24",
        steel: "#262833",
        mist: "#B4B4BF",
        ivory: "#F5F3F5",
        violet: { DEFAULT: "#A335F5", deep: "#6d28d9" },
        pink: { DEFAULT: "#FF168B", soft: "#ff5cad" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
      },
      backgroundImage: {
        "accent-gradient": "linear-gradient(135deg,#A335F5 0%,#FF168B 100%)",
      },
      maxWidth: {
        magazine: "1440px",
      },
    },
  },
  plugins: [typography],
};
export default config;
