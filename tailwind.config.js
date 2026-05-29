/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        nunito: ["Nunito", "system-ui", "sans-serif"],
      },
      colors: {
        "dialog-bg": "#fff8e7",
        "dialog-border": "#8b6f47",
        "dialog-text": "#4a3b2a",
        accent: "#7cb342",
        "bg-dark": "#1a1f24",
      },
    },
  },
  plugins: [],
};
