import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0d1117",
        surface: "#161b22",
        border: "#30363d",
        "border-subtle": "#21262d",
        "text-primary": "#e6edf3",
        "text-secondary": "#8b949e",
        "text-muted": "#6e7681",
        "text-hint": "#484f58",
        green: {
          accent: "#4ade80",
          bg: "#1c2d1e",
          border: "#238636",
        },
        amber: {
          accent: "#f0b429",
          bg: "#2d2a1a",
          border: "#9e6a03",
        },
        red: {
          accent: "#f85149",
          bg: "#2d1a1a",
          border: "#8b3030",
        },
        blue: {
          accent: "#60a5fa",
          bg: "#1a2633",
          border: "#2563ab",
        },
        purple: {
          accent: "#a78bfa",
          bg: "#1c1a33",
          border: "#6d5fad",
        },
      },
      borderRadius: {
        card: "8px",
        element: "6px",
        "card-lg": "12px",
      },
      fontSize: {
        base: ["13px", "1.5"],
        sm: ["12px", "1.5"],
        label: ["11px", "1.4"],
        hint: ["10px", "1.4"],
      },
      fontWeight: {
        regular: "400",
        medium: "500",
      },
    },
  },
  plugins: [],
};
export default config;
