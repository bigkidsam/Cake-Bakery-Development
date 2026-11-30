import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      colors: {
        patisserie: {
          bg: '#FAF7F2',
          surface: '#F0E9DF',
          text: '#30251F',
          muted: '#82756D',
          brand: '#493329',
          accent: '#D8A9A5',
          gold: '#C5A477',
          success: '#477A5B',
          warning: '#C58C42',
          danger: '#B65353',
          border: '#E8DFD5',
        },
        cream: '#FAF7F2',
        blush: '#D8A9A5',
        chocolate: '#493329',
        rosegold: '#C5A477',
        charcoal: '#30251F',
        bakery: {
          50: '#FAF7F2',
          100: '#F0E9DF',
          200: '#E8DFD5',
          300: '#D8A9A5',
          400: '#C5A477',
          500: '#82756D',
          600: '#493329',
          700: '#3D2A22',
          800: '#30251F',
          900: '#251C18',
          950: '#1A1310',
        },
        roseGold: {
          50: '#FAF7F2',
          100: '#F0E9DF',
          200: '#E8DFD5',
          300: '#D8A9A5',
          400: '#C5A477',
          500: '#B08D5F',
          600: '#82756D',
          700: '#493329',
          800: '#30251F',
          900: '#251C18',
        },
      },
    },
  },
  plugins: [],
};
export default config;
