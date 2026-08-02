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
        ink: {
          50: "#f5f5f4",
          100: "#e7e7e4",
          200: "#d1d1cc",
          300: "#b0b0a8",
          400: "#88887e",
          500: "#6d6d63",
          600: "#56564e",
          700: "#464640",
          800: "#3a3a35",
          900: "#2d2d2a",
          950: "#1a1a17",
        },
        jade: {
          50: "#eef8f2",
          100: "#dcefe5",
          200: "#bfdfcf",
          300: "#94c8b1",
          400: "#6aaf91",
          500: "#4b9578",
          600: "#397d64",
          700: "#2e6853",
          800: "#285545",
          900: "#21483b",
          950: "#142f26",
        },
      },
      fontFamily: {
        serif: [
          "Noto Serif SC",
          "Source Han Serif SC",
          "STSong",
          "SimSun",
          "serif",
        ],
        sans: [
          "Noto Sans SC",
          "Source Han Sans SC",
          "PingFang SC",
          "Microsoft YaHei",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};
export default config;
