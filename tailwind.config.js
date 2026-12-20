/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
      },
      colors: {
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
          light: "var(--color-accent-light)",
        },
        income: {
          DEFAULT: "var(--color-income)",
          mid: "var(--color-income-mid)",
          light: "var(--color-income-light)",
        },
        expense: {
          DEFAULT: "var(--color-expense)",
          mid: "var(--color-expense-mid)",
          light: "var(--color-expense-light)",
        },
        pending: {
          DEFAULT: "var(--color-pending)",
          light: "var(--color-pending-light)",
        },
        surface: {
          DEFAULT: "var(--color-bg)",
          alt: "var(--color-bg-alt)",
        },
      },
      boxShadow: {
        glass: "var(--glass-shadow)",
        "glass-md": "var(--glass-shadow-md)",
        "glass-lg": "var(--glass-shadow-lg)",
      },
      backdropBlur: {
        glass: "var(--blur-glass)",
        "glass-strong": "var(--blur-glass-strong)",
      },
    },
  },
  plugins: [],
};
