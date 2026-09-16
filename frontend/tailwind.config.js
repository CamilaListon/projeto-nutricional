/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18251f",
        mint: "#e7f6ef",
        leaf: "#2f8f67",
        coral: "#f47e69",
        cream: "#fbfaf6"
      },
      boxShadow: { soft: "0 12px 40px rgba(24, 37, 31, .08)" }
    }
  },
  plugins: []
};
