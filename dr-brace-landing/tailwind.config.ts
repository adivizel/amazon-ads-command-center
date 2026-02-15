import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#0a0e1a",
          dark: "#0d1117",
          card: "#161b22",
          border: "#21262d",
          gold: "#d4a843",
          "gold-light": "#e8c36a",
          accent: "#3b82f6",
          white: "#f0f6fc",
          muted: "#8b949e",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
