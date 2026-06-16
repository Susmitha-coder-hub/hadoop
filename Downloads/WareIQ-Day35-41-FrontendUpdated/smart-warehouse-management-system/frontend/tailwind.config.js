/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sidebar: "#1E293B",
        background: "#FFFFFF",
        surface: "#FFFFFF",
        primary: {
          DEFAULT: "#0F766E",
          hover: "#115E59",
        },
        success: "#3F9142",
        warning: "#D97706",
        danger: "#B91C1C",
        border: "#E7E5E4",
        text: {
          primary: "#1C1917",
          secondary: "#57534E",
        },
      },
      boxShadow: {
        'soft': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
