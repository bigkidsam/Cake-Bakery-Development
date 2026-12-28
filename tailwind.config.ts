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
          bg: '#FAFAFC',
          surface: '#F3F4F6',
          text: '#111111',
          muted: '#6B7280',
          brand: '#111111',
          accent: '#F9B4CE',
          gold: '#EC4899',
          success: '#15803D',
          warning: '#D97706',
          danger: '#DC2626',
          border: '#E5E7EB',
        },
        cream: '#FAFAFC',
        blush: '#F9B4CE',
        chocolate: '#18181B',
        rosegold: '#EC4899',
        charcoal: '#111111',
        bakery: {
          50: '#FAFAFC',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#F9B4CE',
          400: '#F472B6',
          500: '#6B7280',
          600: '#E11D48',
          700: '#BE123C',
          800: '#18181B',
          900: '#111111',
          950: '#09090B',
        },
        roseGold: {
          50: '#FFF1F2',
          100: '#FFE4E6',
          200: '#FECDD3',
          300: '#FDA4AF',
          400: '#FB7185',
          500: '#F43F5E',
          600: '#E11D48',
          700: '#BE123C',
          800: '#9F1239',
          900: '#881337',
        },
      },
    },
  },
  plugins: [],
};
export default config;
