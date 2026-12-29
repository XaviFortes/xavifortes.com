/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["Geist Mono Variable", "ui-monospace", "monospace"],
        sans: ["Geist Variable", "system-ui", "sans-serif"],
      },
      colors: {
        slate: { 500: "#90a0b6", 600: "#8899ad" },
        surface: {
          0: "#080e16",
          1: "#0b131e",
          2: "#101b28",
          3: "#162435",
        },
        brand: {
          DEFAULT: "#43e5ca",
          dim: "#20bca8",
          bright: "#71f5de",
        },
        accent: {
          green: "#67d7f7",
          orange: "#fb923c",
          red: "#f87171",
        },
      },
    },
  },
  plugins: [],
};
