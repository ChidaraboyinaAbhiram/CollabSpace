/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: "#FFFFFF",
        surface: "#FFFFFF",
        panel: "#F6F7F9",
        line: "#E3E6EA",
        ink: "#17191C",
        muted: "#5B626B",
        accent: {
          DEFAULT: "#0F766E",
          hover: "#115E59",
          soft: "#CCFBF1",
        },
        highlight: "#FDE68A",
        danger: {
          DEFAULT: "#B42318",
          hover: "#912018",
          soft: "#FEF3F2",
        },
        success: {
          DEFAULT: "#2F7D32",
          hover: "#256628",
          soft: "#ECFDF3",
        },
      },
      fontFamily: {
        heading: ["Fraunces", "Georgia", "serif"],
        body: ["Source Sans 3", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "6px",
        sm: "4px",
        md: "6px",
        lg: "6px",
        xl: "6px",
        "2xl": "6px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(23, 25, 28, 0.05)",
        panel: "0 4px 16px rgba(23, 25, 28, 0.06)",
      },
    },
  },
  plugins: [],
};
