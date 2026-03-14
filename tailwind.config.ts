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
        bi: {
          50: "#eef4fb",
          100: "#dce8f7",
          200: "#b7d1ef",
          300: "#86b3e2",
          400: "#568fd2",
          500: "#2b6fbf",
          600: "#1f5aa4",
          700: "#174a89",
          800: "#123c6f",
          900: "#0d2f59",
        },
        gold: {
          50: "#fdf8ed",
          100: "#faf0d3",
          200: "#f3dd9f",
          300: "#e9c66a",
          400: "#dcad3f",
          500: "#c8952b",
          600: "#ad7a1f",
          700: "#8b6018",
          800: "#724f16",
          900: "#5f4215",
        },
      },
      fontFamily: {
        sans: ["Poppins", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
