import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        economist: "#E3120B",
        newsprint: "#FDFCF9",
        ink: "#111111",
        wired: "#00E5FF",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "'Times New Roman'", "serif"],
        display: ["var(--font-display)", "Georgia", "'Times New Roman'", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "'Cascadia Code'", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
