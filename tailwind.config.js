/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: [
          "ui-rounded",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Rounded"',
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      colors: {
        flow: "#ffffff",
      },
      animation: {
        "gradient-flow": "gradient-flow 18s ease-in-out infinite",
        ripple: "ripple 2.75s ease-out infinite",
        "logo-float": "logo-float 5s ease-in-out infinite",
        "spark-pulse": "spark-pulse 2.4s ease-in-out infinite",
        "fade-up": "fade-up 0.7s ease-out forwards",
        "fade-up-delayed": "fade-up 0.75s ease-out 0.35s forwards",
        // CTA：悬停果冻弹跳（keyframes 见 jelly-bounce）
        "jelly-bounce": "jelly-bounce 0.78s linear forwards",
        "beam-breathe": "beam-breathe 9s ease-in-out infinite",
        "beam-breathe-slow": "beam-breathe-slow 12s ease-in-out 1.5s infinite",
      },
      keyframes: {
        "jelly-bounce": {
          "0%": {
            transform: "translate3d(0, 0, 0) scale(1, 1)",
          },
          "14%": {
            transform: "translate3d(0, -11px, 0) scale(1.09, 0.9)",
          },
          "28%": {
            transform: "translate3d(0, 5px, 0) scale(0.91, 1.1)",
          },
          "44%": {
            transform: "translate3d(0, -8px, 0) scale(1.05, 0.95)",
          },
          "58%": {
            transform: "translate3d(0, 3px, 0) scale(0.96, 1.05)",
          },
          "72%": {
            transform: "translate3d(0, -5px, 0) scale(1.03, 0.98)",
          },
          "85%": {
            transform: "translate3d(0, 1px, 0) scale(0.99, 1.02)",
          },
          "100%": {
            transform: "translate3d(0, 0, 0) scale(1, 1)",
          },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "gradient-flow": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        ripple: {
          "0%": { transform: "scale(0.82)", opacity: "0.58" },
          "75%": { transform: "scale(1.52)", opacity: "0" },
          "100%": { transform: "scale(1.52)", opacity: "0" },
        },
        "logo-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "spark-pulse": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.08)" },
        },
        "beam-breathe": {
          "0%, 100%": { opacity: "0.26" },
          "50%": { opacity: "0.42" },
        },
        "beam-breathe-slow": {
          "0%, 100%": { opacity: "0.16" },
          "50%": { opacity: "0.3" },
        },
      },
    },
  },
  plugins: [],
};
