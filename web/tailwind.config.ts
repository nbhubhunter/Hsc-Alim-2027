import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        brand: {
          50: "#f2f0ff",
          100: "#e9e4ff",
          500: "#6854d9",
          600: "#5943c4",
          700: "#49359f"
        },
        mint: "#0d9488"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(42, 35, 90, 0.10)",
        glass: "0 12px 36px rgba(42, 35, 90, 0.08)"
      },
      borderRadius: {
        "4xl": "2rem"
      }
    }
  },
  plugins: []
};

export default config;
